// Project state, demo beat, serialization, share links and local autosave
// for the Beatmaker step sequencer. Everything stays on the visitor's device.

import { RoleId, getKit, ROLE_IDS } from "./kits";

/** 0 = accent, 1 = normal, 2 = soft */
export type Velocity = 0 | 1 | 2;
export const VELOCITY_GAIN = [1, 0.72, 0.5] as const;

export type StepMap = Record<RoleId, number[]>;
export type VelMap = Partial<Record<RoleId, Record<number, Velocity>>>;
export type SoundMap = Partial<Record<RoleId, 0 | 1>>;

export interface Project {
  kit: string;
  bpm: number;
  swing: number;
  triplet: boolean;
  steps: StepMap;
  vel: VelMap;
  sounds: SoundMap;
  name?: string;
}

export const STORAGE_KEY = "beatmaker.project.v1";
export const TOOLTIP_KEY = "beatmaker.tooltip.seen.v1";
export const STEPS_16 = 16;
export const STEPS_TRIPLET = 12;

export type ProjectErrorKind = "notProject" | "tempoRange" | "tooLarge";

/** Parse failures carry a key the page renders through its UI strings. */
export class ProjectParseError extends Error {
  kind: ProjectErrorKind;
  constructor(kind: ProjectErrorKind) {
    super(kind);
    this.name = "ProjectParseError";
    this.kind = kind;
  }
}

export function stepCount(triplet: boolean): number {
  return triplet ? STEPS_TRIPLET : STEPS_16;
}

export function emptySteps(): StepMap {
  const steps = {} as StepMap;
  for (const id of ROLE_IDS) steps[id] = [];
  return steps;
}

export function countHits(project: Project): number {
  let n = 0;
  for (const id of ROLE_IDS) n += project.steps[id]?.length ?? 0;
  return n;
}

export function cloneProject(project: Project): Project {
  return {
    kit: project.kit,
    bpm: project.bpm,
    swing: project.swing,
    triplet: project.triplet,
    name: project.name,
    steps: structuredClone(project.steps),
    vel: structuredClone(project.vel),
    sounds: { ...project.sounds },
  };
}

/** The named beat the tool loads on arrival. The kick row stays clear of
 * steps 0/4/8/12 so a visitor programming four-on-the-floor starts fresh. */
export function demoProject(): Project {
  return {
    kit: "acoustic",
    bpm: 96,
    swing: 0,
    triplet: false,
    name: "Backbeat 96",
    steps: {
      kick: [],
      snare: [4, 12],
      clap: [12],
      hatClosed: [0, 2, 4, 6, 8, 10, 12, 14],
      hatOpen: [6],
      tom: [],
      rim: [7, 15],
      cowbell: [],
    },
    vel: { hatClosed: { 0: 0, 8: 0 } },
    sounds: {},
  };
}

type RawRecord = { [key: string]: unknown };

function validSteps(value: unknown): number[] | null {
  if (!Array.isArray(value)) return null;
  const out: number[] = [];
  for (const v of value) {
    if (typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 15) {
      if (!out.includes(v)) out.push(v);
    }
  }
  out.sort((a, b) => a - b);
  return out;
}

function validVelocity(value: unknown): VelMap {
  const out: VelMap = {};
  if (!value || typeof value !== "object") return out;
  const raw = value as RawRecord;
  for (const role of ROLE_IDS) {
    const entry = raw[role];
    if (!entry || typeof entry !== "object") continue;
    const map: Record<number, Velocity> = {};
    for (const [k, v] of Object.entries(entry as RawRecord)) {
      const step = Number(k);
      if (
        Number.isInteger(step) && step >= 0 && step <= 15 &&
        (v === 0 || v === 1 || v === 2)
      ) {
        map[step] = v;
      }
    }
    if (Object.keys(map).length > 0) out[role] = map;
  }
  return out;
}

function validSounds(value: unknown): SoundMap {
  const out: SoundMap = {};
  if (!value || typeof value !== "object") return out;
  const raw = value as RawRecord;
  for (const role of ROLE_IDS) {
    const v = raw[role];
    if (v === 0 || v === 1) out[role] = v;
  }
  return out;
}

function projectFromParsed(obj: RawRecord): Project {
  if (!obj || typeof obj !== "object") {
    throw new ProjectParseError("notProject");
  }
  const bpm = obj.bpm;
  if (typeof bpm !== "number" || !Number.isFinite(bpm) || bpm < 60 || bpm > 240) {
    throw new ProjectParseError("tempoRange");
  }
  const rawSteps = obj.steps;
  if (!rawSteps || typeof rawSteps !== "object") {
    throw new ProjectParseError("notProject");
  }
  const kitId = typeof obj.kit === "string" && getKit(obj.kit) ? obj.kit : "acoustic";
  const swingRaw = typeof obj.swing === "number" && Number.isFinite(obj.swing) ? obj.swing : 0;
  const steps = emptySteps();
  let sawAnyRoleKey = false;
  for (const role of ROLE_IDS) {
    const parsed = validSteps((rawSteps as RawRecord)[role]);
    if (parsed) {
      sawAnyRoleKey = true;
      steps[role] = parsed;
    }
  }
  if (!sawAnyRoleKey) {
    throw new ProjectParseError("notProject");
  }
  return {
    kit: kitId,
    bpm: Math.round(bpm),
    swing: Math.min(60, Math.max(0, Math.round(swingRaw))),
    triplet: obj.triplet === true,
    steps,
    vel: validVelocity(obj.velocity),
    sounds: validSounds(obj.sounds),
    name: typeof obj.name === "string" ? obj.name : undefined,
  };
}

/** Serialize to the project-file format written by the Download button. */
export function serializeProject(project: Project): string {
  return JSON.stringify({
    format: "beatmaker-project",
    version: 1,
    savedAt: new Date().toISOString(),
    kit: project.kit,
    bpm: project.bpm,
    swing: project.swing,
    triplet: project.triplet,
    name: project.name,
    steps: project.steps,
    velocity: project.vel,
    sounds: project.sounds,
  });
}

/** Parse a project file's text; throws ProjectParseError with a key. */
export function parseProject(text: string): Project {
  if (text.length > 200_000) {
    throw new ProjectParseError("tooLarge");
  }
  let obj: unknown;
  try {
    obj = JSON.parse(text);
  } catch {
    throw new ProjectParseError("notProject");
  }
  return projectFromParsed(obj as RawRecord);
}

// --- share links -----------------------------------------------------------

interface CompactShare {
  k: string;
  b: number;
  s: number;
  t: 0 | 1;
  st: Record<string, number[]>;
  v?: Record<string, Record<string, number>>;
  sd?: Record<string, number>;
  n?: string;
}

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (const byte of bytes) bin += String.fromCharCode(byte);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(s: string): string {
  let b64 = s.replace(/-/g, "+").replace(/_/g, "/");
  while (b64.length % 4 !== 0) b64 += "=";
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodeShare(project: Project): string {
  const compact: CompactShare = {
    k: project.kit,
    b: project.bpm,
    s: project.swing,
    t: project.triplet ? 1 : 0,
    st: project.steps,
    n: project.name,
  };
  const vel: Record<string, Record<string, number>> = {};
  for (const role of ROLE_IDS) {
    const map = project.vel[role];
    if (map && Object.keys(map).length > 0) {
      vel[role] = {};
      for (const [step, v] of Object.entries(map)) {
        if (v !== 1) vel[role][step] = v;
      }
    }
  }
  if (Object.keys(vel).length > 0) compact.v = vel;
  const sd: Record<string, number> = {};
  for (const role of ROLE_IDS) {
    const v = project.sounds[role];
    if (v === 1) sd[role] = 1;
  }
  if (Object.keys(sd).length > 0) compact.sd = sd;
  return toBase64Url(JSON.stringify(compact));
}

export function decodeShare(code: string): Project {
  const text = fromBase64Url(code);
  const obj = JSON.parse(text) as RawRecord;
  const full = {
    kit: obj.k,
    bpm: obj.b,
    swing: obj.s,
    triplet: obj.t === 1,
    steps: obj.st,
    velocity: obj.v,
    sounds: obj.sd,
    name: obj.n,
  };
  return projectFromParsed(full);
}

// --- local autosave --------------------------------------------------------

export function saveLocal(project: Project): void {
  try {
    localStorage.setItem(STORAGE_KEY, serializeProject(project));
  } catch {
    /* storage unavailable (private mode): the session still lives in the tab */
  }
}

export function loadLocal(): Project | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return parseProject(raw);
  } catch {
    return null;
  }
}

/** "Acoustic" etc. for status lines; falls back safely for unknown ids. */
export function kitDisplayName(id: string): string {
  return getKit(id)?.name ?? "Acoustic";
}
