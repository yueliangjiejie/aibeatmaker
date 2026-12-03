"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { FREE_KITS, ROLES, ROLE_IDS, getKit, kitLabel, soundParamsFor } from "../../lib/beat/kits";
import { playHit, masterChain } from "../../lib/beat/synth";
import { encodeWav, formatBytes } from "../../lib/beat/wav";
import {
  trackExport,
  trackFirstGroove,
  trackSaveProject,
  trackTaskComplete,
  trackTaskError,
  trackTaskStart,
  trackToolJob,
} from "../../lib/analytics";
import {
  VELOCITY_GAIN,
  cloneProject,
  countHits,
  decodeShare,
  demoProject,
  emptySteps,
  encodeShare,
  loadLocal,
  parseProject,
  ProjectParseError,
  saveLocal,
  serializeProject,
  stepCount,
  type Project,
  type Velocity,
} from "../../lib/beat/project";
import { getPreset, projectFromPreset } from "../../lib/beat/presets";
import { formatMessage, type UiStrings } from "../../lib/ui-strings";

const LOOKAHEAD_S = 0.12;
const TIMER_MS = 25;
const TOOLTIP_KEY = "beatmaker.tooltip.seen";
const PRESET_EVENT = "beatmaker:load-preset";

type Root = "idle" | "working" | "success" | "error";
type SaveState = "idle" | "saved" | "opened" | "recovered" | "shared";

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(" ");

function triggerDownload(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true" focusable="false">
      <path d="M4 2.2v11.6L13.2 8z" fill="currentColor" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true" focusable="false">
      <path d="M3.8 2.4h3.1v11.2H3.8zM9.1 2.4h3.1v11.2H9.1z" fill="currentColor" />
    </svg>
  );
}

/** The one instrument: the pad deck. Carries the grid-play, export-wav and
 * save-open tool surfaces as three spec roots of a single card. */
export default function BeatDeck({ strings: t }: { strings: UiStrings }) {
  const [project, setProject] = useState<Project>(() => demoProject());
  const projectRef = useRef(project);
  projectRef.current = project;

  const [bpmText, setBpmText] = useState("96");
  const [playing, setPlaying] = useState(false);
  const [gridState, setGridState] = useState<Root>("idle");
  const [playheadStep, setPlayheadStep] = useState(-1);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [openError, setOpenError] = useState<string | null>(null);
  const [exportState, setExportState] = useState<Root>("idle");
  const [exportText, setExportText] = useState<string>(t.exportHint);
  const [exportDone, setExportDone] = useState(false);
  const [wave, setWave] = useState<number[] | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [tipOpen, setTipOpen] = useState(false);

  const toastTimer = useRef<number | null>(null);
  const historyRef = useRef<Array<{ label: string; project: Project }>>([]);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<AudioNode | null>(null);
  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const nextTimeRef = useRef(0);
  const stepRef = useRef(0);
  const queueRef = useRef<Array<{ step: number; time: number }>>([]);
  const playingRef = useRef(false);
  const seenStepRef = useRef(false);
  const loopDoneRef = useRef(false);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const lastOpenedNameRef = useRef<string>("project.json");
  const strokeRef = useRef<{ active: boolean; value: boolean; snapshot: Project | null; cells: Set<string> }>({
    active: false,
    value: true,
    snapshot: null,
    cells: new Set(),
  });

  const per = stepCount(project.triplet);
  const hits = useMemo(() => countHits(project), [project]);
  const kitName = getKit(project.kit)?.name ?? FREE_KITS[0].name;
  const nameOrUntitled = project.name ?? t.patternUntitled;
  const velLevelNames = [t.velAccent, t.velNormal, t.velSoft];

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const pushHistory = useCallback((label: string, snapshot?: Project) => {
    historyRef.current.push({ label, project: snapshot ?? cloneProject(projectRef.current) });
    if (historyRef.current.length > 100) historyRef.current.shift();
  }, []);

  const applyProject = useCallback((p: Project) => {
    setProject(p);
    setBpmText(String(p.bpm));
  }, []);

  const rememberTip = useCallback(() => {
    try {
      window.localStorage.setItem(TOOLTIP_KEY, "1");
    } catch {
      /* storage may be unavailable; the tooltip just shows again */
    }
  }, []);

  const dismissTip = useCallback(() => {
    setTipOpen(false);
    rememberTip();
  }, [rememberTip]);

  const ensureAudio = useCallback((): AudioContext => {
    let ctx = ctxRef.current;
    if (!ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) throw new Error("no audio");
      ctx = new Ctor();
      masterRef.current = masterChain(ctx);
      ctxRef.current = ctx;
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  }, []);

  /* The lookahead scheduler: notes are stamped on the AudioContext clock,
   * never on timer callbacks. (T18, P9, P10) */
  const schedule = useCallback(() => {
    const ctx = ctxRef.current;
    const master = masterRef.current;
    if (!ctx || !master || !playingRef.current) return;
    const p = projectRef.current;
    const perNow = stepCount(p.triplet);
    const stepDur = 60 / p.bpm / (p.triplet ? 3 : 4);
    while (nextTimeRef.current < ctx.currentTime + LOOKAHEAD_S) {
      const s = stepRef.current % perNow;
      const swingOffset = s % 2 === 1 ? (p.swing / 100) * stepDur * 0.5 : 0;
      const at = nextTimeRef.current + swingOffset;
      const kitDef = getKit(p.kit);
      if (kitDef) {
        for (const role of ROLE_IDS) {
          if (p.steps[role].includes(s)) {
            const vel = (p.vel[role]?.[s] ?? 1) as Velocity;
            const variant = (p.sounds[role] ?? 0) as 0 | 1;
            playHit(ctx, master, at, role, soundParamsFor(kitDef, role, variant), VELOCITY_GAIN[vel]);
          }
        }
      }
      queueRef.current.push({ step: s, time: at });
      nextTimeRef.current += stepDur;
      stepRef.current += 1;
    }
  }, []);

  const tick = useCallback(() => {
    const ctx = ctxRef.current;
    if (!ctx || !playingRef.current) return;
    const q = queueRef.current;
    let current = -1;
    const now = ctx.currentTime;
    while (q.length > 0 && q[0].time <= now) {
      current = q.shift()!.step;
    }
    if (current >= 0) {
      setPlayheadStep(current);
      if (current > 0) {
        seenStepRef.current = true;
      } else if (seenStepRef.current && !loopDoneRef.current) {
        loopDoneRef.current = true;
        const p = projectRef.current;
        trackTaskComplete({ tool: "beat-deck", bpm: p.bpm, hits: countHits(p) });
        trackToolJob({ tool: "beat-deck", next: "play", bpm: p.bpm, kit: p.kit, hits: countHits(p) });
      }
    }
    rafRef.current = window.requestAnimationFrame(tick);
  }, []);

  const start = useCallback(() => {
    const raw = Number(bpmText.trim());
    if (!Number.isFinite(raw) || raw < 60 || raw > 240) {
      setGridState("error");
      trackTaskError("bpm_out_of_range", { tool: "beat-deck" });
      return;
    }
    if (Math.round(raw) !== projectRef.current.bpm) {
      setProject((p) => ({ ...p, bpm: Math.round(raw) }));
    }
    const ctx = ensureAudio();
    setTipOpen(false);
    rememberTip();
    playingRef.current = true;
    setPlaying(true);
    setGridState("success");
    stepRef.current = 0;
    seenStepRef.current = false;
    loopDoneRef.current = false;
    trackTaskStart({
      tool: "beat-deck",
      bpm: Math.round(raw),
      kit: projectRef.current.kit,
      hits: countHits(projectRef.current),
    });
    queueRef.current = [];
    nextTimeRef.current = ctx.currentTime + 0.06;
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(schedule, TIMER_MS);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = window.requestAnimationFrame(tick);
  }, [bpmText, ensureAudio, rememberTip, schedule, tick]);

  const stop = useCallback(() => {
    playingRef.current = false;
    setPlaying(false);
    setGridState((s) => (s === "error" ? s : "idle"));
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    queueRef.current = [];
    setPlayheadStep(-1);
  }, []);

  const togglePlay = useCallback(() => {
    if (playingRef.current) stop();
    else start();
  }, [start, stop]);

  const undo = useCallback(() => {
    const entry = historyRef.current.pop();
    if (!entry) {
      showToast(t.undoNothing);
      return;
    }
    applyProject(entry.project);
    showToast(formatMessage(t.undoToast, { action: entry.label }));
  }, [t, applyProject, showToast]);

  /* First visit: share link wins, then the autosaved session, then the
   * first-visit tooltip over the untouched demo beat. */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shared = params.get("b");
    if (shared) {
      try {
        applyProject(decodeShare(shared));
        setSaveState("shared");
        return;
      } catch {
        showToast(t.shareBroken);
      }
    }
    const saved = loadLocal();
    if (saved) {
      applyProject(saved);
      setSaveState("recovered");
      return;
    }
    let seen = false;
    try {
      seen = window.localStorage.getItem(TOOLTIP_KEY) === "1";
    } catch {
      seen = false;
    }
    if (!seen) setTipOpen(true);
  }, [applyProject, showToast, t]);

  /* Autosave from the first edit (T10). */
  const firstProjectRender = useRef(true);
  useEffect(() => {
    if (firstProjectRender.current) {
      firstProjectRender.current = false;
      return;
    }
    const id = window.setTimeout(() => {
      saveLocal(projectRef.current);
      setSaveState("saved");
      setOpenError(null);
    }, 250);
    return () => window.clearTimeout(id);
  }, [project]);

  /* Keyboard: Space toggles the transport, Z undoes (T4, T7, P12). */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement as HTMLElement | null;
      const tag = el?.tagName ?? "";
      const typing =
        tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA" || (el?.isContentEditable ?? false);
      if (e.key === " " && !typing && tag !== "BUTTON" && tag !== "A") {
        e.preventDefault();
        if (playingRef.current) stop();
        else start();
        return;
      }
      if ((e.key === "z" || e.key === "Z") && !typing) {
        e.preventDefault();
        undo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [start, stop, undo]);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    },
    [],
  );

  /* Starter-pattern cards elsewhere on the page ask the deck to load. */
  useEffect(() => {
    const onLoad = (e: Event) => {
      const preset = getPreset((e as CustomEvent<string>).detail);
      if (!preset) return;
      pushHistory(formatMessage(t.undoPreset, { name: preset.name }));
      applyProject(projectFromPreset(preset));
      showToast(formatMessage(t.presetLoaded, { name: preset.name, bpm: preset.bpm, swing: preset.swing }));
    };
    window.addEventListener(PRESET_EVENT, onLoad);
    return () => window.removeEventListener(PRESET_EVENT, onLoad);
  }, [t, applyProject, pushHistory, showToast]);

  /* Stroke painting: one undo entry per stroke (P14). */
  useEffect(() => {
    const end = () => {
      const stroke = strokeRef.current;
      if (!stroke.active) return;
      stroke.active = false;
      const snap = stroke.snapshot;
      stroke.snapshot = null;
      if (!snap) return;
      let label: string;
      if (stroke.cells.size === 1) {
        const [key] = stroke.cells;
        const [rolePart, stepPart] = key.split(":");
        const roleName = ROLES.find((r) => r.id === (rolePart as keyof typeof project.steps))?.name ?? rolePart;
        const n = Number(stepPart) + 1;
        label = stroke.value
          ? formatMessage(t.undoAddStep, { track: roleName, step: n })
          : formatMessage(t.undoRemoveStep, { track: roleName, step: n });
      } else {
        label = stroke.value ? t.undoPaintAdd : t.undoPaintRemove;
      }
      historyRef.current.push({ label, project: snap });
      if (historyRef.current.length > 100) historyRef.current.shift();
    };
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    return () => {
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
    };
  }, [t]);

  const commitBpm = useCallback((value: string) => {
    setBpmText(value);
    const n = Number(value.trim());
    if (value.trim() !== "" && Number.isFinite(n) && n >= 60 && n <= 240) {
      const rounded = Math.round(n);
      if (rounded !== projectRef.current.bpm) setProject((p) => ({ ...p, bpm: rounded }));
      setGridState((s) => (s === "error" ? "idle" : s));
    }
  }, []);

  const onBpmChange = (e: ChangeEvent<HTMLInputElement>) => commitBpm(e.target.value);

  const onSwing = (e: ChangeEvent<HTMLInputElement>) => {
    const v = Math.round(Number(e.target.value));
    setProject((p) => ({ ...p, swing: Math.max(0, Math.min(60, Number.isFinite(v) ? v : 0)) }));
  };

  const toggleTriplet = useCallback(() => {
    pushHistory(t.undoTriplet);
    setProject((p) => ({ ...p, triplet: !p.triplet }));
  }, [pushHistory, t]);

  const onKit = (e: ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    if (id === projectRef.current.kit) return;
    pushHistory(t.undoKit);
    setProject((p) => ({ ...p, kit: id, sounds: {} }));
  };

  const onSound = (role: keyof Project["steps"], e: ChangeEvent<HTMLSelectElement>) => {
    const v: 0 | 1 = Number(e.target.value) === 1 ? 1 : 0;
    if ((projectRef.current.sounds[role] ?? 0) === v) return;
    const roleName = ROLES.find((r) => r.id === role)?.name ?? role;
    pushHistory(formatMessage(t.undoSound, { track: roleName }));
    setProject((p) => ({ ...p, sounds: { ...p.sounds, [role]: v } }));
  };

  const cycleVelocity = useCallback(
    (role: keyof Project["steps"], s: number) => {
      const current = (projectRef.current.vel[role]?.[s] ?? 1) as Velocity;
      const next = ((current + 1) % 3) as Velocity;
      const roleName = ROLES.find((r) => r.id === role)?.name ?? role;
      pushHistory(
        formatMessage(t.undoVelocity, { track: roleName, step: s + 1, level: velLevelNames[next] }),
      );
      setProject((prev) => {
        const roleVel = { ...(prev.vel[role] ?? {}) };
        roleVel[s] = next;
        return { ...prev, vel: { ...prev.vel, [role]: roleVel } };
      });
    },
    [pushHistory, t, velLevelNames],
  );

  const setStep = useCallback((role: keyof Project["steps"], s: number, on: boolean) => {
    setProject((prev) => {
      const arr = prev.steps[role].filter((x) => x !== s);
      if (on) {
        arr.push(s);
        arr.sort((a, b) => a - b);
        // The visitor has made their own groove from this moment on.
        trackFirstGroove({ kit: prev.kit });
      }
      return { ...prev, steps: { ...prev.steps, [role]: arr } };
    });
  }, []);

  const toggleStepFromKey = (role: keyof Project["steps"], s: number) => {
    const on = !projectRef.current.steps[role].includes(s);
    const roleName = ROLES.find((r) => r.id === role)?.name ?? role;
    pushHistory(formatMessage(on ? t.undoAddStep : t.undoRemoveStep, { track: roleName, n: s + 1 }));
    setStep(role, s, on);
  };

  const onPadPointerDown = (e: ReactPointerEvent<HTMLButtonElement>, role: keyof Project["steps"], s: number) => {
    if (e.shiftKey && projectRef.current.steps[role].includes(s)) {
      cycleVelocity(role, s);
      return;
    }
    const on = !projectRef.current.steps[role].includes(s);
    strokeRef.current = {
      active: true,
      value: on,
      snapshot: cloneProject(projectRef.current),
      cells: new Set([`${role}:${s}`]),
    };
    setStep(role, s, on);
  };

  const onGridPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const stroke = strokeRef.current;
    if (!stroke.active) return;
    const target = document.elementFromPoint(e.clientX, e.clientY);
    if (!target) return;
    const pad = target.closest("[data-step]");
    const row = target.closest("[data-row]");
    if (!pad || !row) return;
    const role = row.getAttribute("data-row") as keyof Project["steps"];
    const s = Number(pad.getAttribute("data-step"));
    if (!Number.isInteger(s) || s < 0 || !ROLE_IDS.includes(role)) return;
    if (projectRef.current.steps[role].includes(s) === stroke.value) return;
    stroke.cells.add(`${role}:${s}`);
    setStep(role, s, stroke.value);
  };

  const clearGrid = useCallback(() => {
    pushHistory(t.undoClear);
    setProject((p) => ({ ...p, steps: emptySteps(), vel: {}, name: undefined }));
    showToast(t.clearToast);
  }, [pushHistory, t, showToast]);

  const reloadDemo = useCallback(() => {
    pushHistory(t.undoDemo);
    applyProject(demoProject());
    showToast(t.demoReloaded);
  }, [pushHistory, t, applyProject, showToast]);

  const saveNow = useCallback(() => {
    saveLocal(projectRef.current);
    setSaveState("saved");
    showToast(t.saveToast);
    trackSaveProject({ where: "device" });
  }, [t, showToast]);

  const downloadProject = useCallback(() => {
    const blob = new Blob([serializeProject(projectRef.current)], { type: "application/json" });
    triggerDownload(blob, "beatmaker-project.json");
    setSaveState("saved");
    showToast(t.projectDownloaded);
    trackSaveProject({ where: "download" });
  }, [t, showToast]);

  const applyFile = useCallback(
    async (file: File) => {
      if (file.size > 200_000) {
        setOpenError(t.errTooLarge);
        return;
      }
      let text = "";
      try {
        text = await file.text();
      } catch {
        setOpenError(formatMessage(t.errNotProjectNamed, { file: file.name }));
        return;
      }
      try {
        const p = parseProject(text);
        pushHistory(t.undoOpen);
        applyProject(p);
        lastOpenedNameRef.current = file.name;
        setOpenError(null);
        setSaveState("opened");
      } catch (err) {
        if (err instanceof ProjectParseError && err.kind === "tempoRange") {
          setOpenError(t.errTempoRange);
        } else {
          setOpenError(formatMessage(t.errNotProjectNamed, { file: file.name }));
        }
      }
    },
    [t, pushHistory, applyProject],
  );

  const onOpenClick = useCallback(() => {
    const input = fileRef.current;
    if (!input) return;
    const existing = input.files?.[0];
    if (existing) void applyFile(existing);
    else input.click();
  }, [applyFile]);

  const onFilePicked = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) void applyFile(f);
  };

  const share = useCallback(() => {
    const base = `${window.location.origin}${window.location.pathname}`;
    const url = `${base}?b=${encodeShare(projectRef.current)}`;
    const done = () => showToast(t.shareCopied);
    const fail = () => showToast(t.shareManual);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).then(done, fail);
    } else {
      fail();
    }
  }, [t, showToast]);

  /* Export WAV: the whole loop renders in an OfflineAudioContext in this
   * browser; the file never leaves the machine. (T3) */
  const exportWav = useCallback(async () => {
    const p = projectRef.current;
    const raw = Number(bpmText.trim());
    if (!Number.isFinite(raw) || raw < 60 || raw > 240) {
      setExportState("error");
      setExportText(t.exportErrorBpm);
      trackTaskError("bpm_out_of_range", { tool: "beat-deck" });
      return;
    }
    const bpm = Math.round(raw);
    setExportState("working");
    setExportText(t.exportWorking);
    try {
      const perNow = stepCount(p.triplet);
      const stepDur = 60 / bpm / (p.triplet ? 3 : 4);
      const seconds = perNow * stepDur + 0.6;
      const sr = 44100;
      const ctx = new OfflineAudioContext(1, Math.ceil(seconds * sr), sr);
      const master = masterChain(ctx);
      const kitDef = getKit(p.kit);
      if (kitDef) {
        for (let s = 0; s < perNow; s++) {
          const swingOffset = s % 2 === 1 ? (p.swing / 100) * stepDur * 0.5 : 0;
          const at = 0.05 + s * stepDur + swingOffset;
          for (const role of ROLE_IDS) {
            if (p.steps[role].includes(s)) {
              const vel = (p.vel[role]?.[s] ?? 1) as Velocity;
              const variant = (p.sounds[role] ?? 0) as 0 | 1;
              playHit(ctx, master, at, role, soundParamsFor(kitDef, role, variant), VELOCITY_GAIN[vel]);
            }
          }
        }
      }
      const rendered = await ctx.startRendering();
      const data = rendered.getChannelData(0);
      const blocks = 70;
      const size = Math.max(1, Math.floor(data.length / blocks));
      const peaks: number[] = [];
      let max = 0.0001;
      for (let i = 0; i < blocks; i++) {
        let peak = 0;
        const from = i * size;
        const to = Math.min(from + size, data.length);
        for (let j = from; j < to; j++) {
          const v = Math.abs(data[j]);
          if (v > peak) peak = v;
        }
        peaks.push(peak);
        if (peak > max) max = peak;
      }
      const norm = peaks.map((v) => Math.max(0.02, v / max));
      const wav = encodeWav(data, sr);
      triggerDownload(wav, "beatmaker-beat.wav");
      setWave(norm);
      setExportDone(true);
      setExportText(
        formatMessage(t.exportResult, {
          file: "beatmaker-beat.wav",
          seconds: seconds.toFixed(1),
          size: formatBytes(wav.size),
        }),
      );
      setExportState("success");
      trackExport({
        tool: "beat-deck",
        format: "wav",
        seconds: Number(seconds.toFixed(1)),
        bytes: wav.size,
      });
      trackTaskComplete({ tool: "beat-deck", bpm, hits: countHits(p) });
      trackToolJob({ tool: "beat-deck", next: "download", bpm, kit: p.kit, hits: countHits(p) });
    } catch {
      setExportState("error");
      setExportText(t.exportFailed);
      trackTaskError("render_failed", { tool: "beat-deck" });
    }
  }, [bpmText, t]);

  const statusText =
    gridState === "error"
      ? t.errorBpmRange
      : playing
        ? formatMessage(t.statusPlaying, { name: nameOrUntitled, bpm: project.bpm })
        : formatMessage(t.statusIdle, { name: nameOrUntitled, bpm: project.bpm });

  const saveArgs = { bpm: project.bpm, kit: kitName, hits };
  const saveStatusText = (() => {
    switch (saveState) {
      case "opened":
        return formatMessage(t.saveStatusOpened, { file: lastOpenedNameRef.current, ...saveArgs });
      case "recovered":
        return formatMessage(t.saveStatusRecovered, saveArgs);
      case "shared":
        return formatMessage(t.saveStatusShared, saveArgs);
      case "saved":
        return formatMessage(t.saveStatusSaved, saveArgs);
      default:
        return formatMessage(t.saveStatusIdle, saveArgs);
    }
  })();
  const saveRootState: Root = openError ? "error" : saveState === "idle" ? "idle" : "success";

  const gridTemplate = {
    gridTemplateColumns: `var(--track-col) repeat(${per}, minmax(var(--pad-min), 1fr))`,
  } as CSSProperties;

  const wavePath = wave
    ? (() => {
        const n = wave.length;
        const top = wave.map((v, i) => `${((i + 0.5) * 140) / n},${18 - v * 16}`);
        const bottom = [...wave]
          .reverse()
          .map((v, i) => `${140 - ((i + 0.5) * 140) / n},${18 + v * 16}`);
        return `M${top.join(" L")} L${bottom.join(" L")} Z`;
      })()
    : null;

  return (
    <section className="deck" id="beatmaker-deck" data-instrument="beatmaker-deck" aria-label={t.deckAria}>
      <div
        className="cap-main"
        data-capability="grid-play"
        data-operation="tool-spec"
        data-state={gridState}
        data-playing={playing ? "true" : "false"}
      >
        <div className="play-slot">
          <button
            type="button"
            className="btn btn-primary play-btn"
            data-tool="play"
            data-jtbd-action="play"
            onClick={togglePlay}
            aria-label={playing ? t.stopAria : t.playAria}
          >
            {playing ? <PauseIcon /> : <PlayIcon />}
            <span>{playing ? t.stop : t.play}</span>
          </button>
        </div>
        <div className="transport-wrap">
          <div className="transport" role="group" aria-label={t.transportAria}>
            <label className="field field-compact">
              <span className="field-label">{t.bpmLabel}</span>
              <input
                className="input input-num"
                type="number"
                inputMode="numeric"
                min={60}
                max={240}
                step={1}
                value={bpmText}
                data-tool-input="bpm"
                data-input="bpm"
                aria-label={t.bpmAria}
                aria-invalid={gridState === "error" || undefined}
                onChange={onBpmChange}
              />
            </label>
            <label className="field field-compact field-swing">
              <span className="field-label">
                {t.swingLabel} <output className="field-value">{project.swing}%</output>
              </span>
              <input
                className="range"
                type="range"
                min={0}
                max={60}
                step={1}
                value={project.swing}
                data-tool-input="swing"
                data-input="swing"
                aria-label={t.swingAria}
                onChange={onSwing}
              />
            </label>
            <button
              type="button"
              className="btn btn-toggle"
              data-tool="triplet"
              aria-pressed={project.triplet}
              onClick={toggleTriplet}
            >
              {t.tripletLabel}
            </button>
            <label className="field field-compact field-kit">
              <span className="field-label">{t.kitLabel}</span>
              <select
                className="select select-kit"
                data-tool-input="kit"
                data-input="kit"
                aria-label={t.kitAria}
                value={project.kit}
                onChange={onKit}
              >
                {FREE_KITS.map((k) => (
                  <option key={k.id} value={k.id}>
                    {kitLabel(k)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {tipOpen ? (
            <div className="deck-tooltip" role="note">
              <p>{t.tooltipBody}</p>
              <button type="button" className="btn btn-secondary btn-small" onClick={dismissTip}>
                {t.tooltipDismiss}
              </button>
            </div>
          ) : null}
        </div>

        <div className="pad-grid-wrap" onPointerMove={onGridPointerMove}>
          <div className="grid-head" style={gridTemplate} aria-hidden="true">
            <span className="grid-corner">{t.tracksLabel}</span>
            {Array.from({ length: per }, (_, s) => (
              <span key={s} className={cx("step-head-num", s % 4 === 0 && "beat", playheadStep === s && "playhead")}>
                {s + 1}
              </span>
            ))}
          </div>
          {ROLES.map((role) => {
            const steps = project.steps[role.id] ?? [];
            return (
              <div
                className="track-row"
                data-row={role.id}
                key={role.id}
                style={{ ...gridTemplate, "--track-color": role.color } as CSSProperties}
              >
                <div className="track-label">
                  <span className="track-name track-name-full">{role.name}</span>
                  <span className="track-name track-name-short" aria-hidden="true">{role.short}</span>
                </div>
                {Array.from({ length: per }, (_, s) => {
                  const on = steps.includes(s);
                  const vel = (project.vel[role.id]?.[s] ?? 1) as Velocity;
                  return (
                    <button
                      type="button"
                      key={s}
                      data-step={s}
                      aria-pressed={on}
                      aria-label={formatMessage(t.stepAriaOff, { track: role.name, n: s + 1 })}
                      title={on ? formatMessage(t.stepAriaOn, { track: role.name, n: s + 1, level: velLevelNames[vel] }) : undefined}
                      className={cx(
                        "pad",
                        on && "is-on",
                        on && `vel-${vel}`,
                        s % 4 === 0 && "beat-start",
                        playheadStep === s && "playhead",
                      )}
                      onPointerDown={(e) => onPadPointerDown(e, role.id, s)}
                      onClick={(e) => { if (e.detail === 0) toggleStepFromKey(role.id, s); }}
                    />
                  );
                })}
              </div>
            );
          })}
        </div>

        <details className="mobile-sounds">
          <summary>{t.mobileSoundsLabel}</summary>
          <div className="sound-grid">
            {ROLES.map((role) => (
              <label className="field field-compact" key={role.id}>
                <span className="field-label">{role.name}</span>
                <select
                  className="select select-sound"
                  aria-label={formatMessage(t.soundAria, { track: role.name })}
                  value={(project.sounds[role.id] ?? 0) as 0 | 1}
                  onChange={(e) => onSound(role.id, e)}
                >
                  {role.variants.map((v, i) => (
                    <option key={v.name} value={i}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        </details>

        <p className={cx("deck-status", gridState === "error" && "is-error")} data-tool-output role="status">
          {statusText}
        </p>
      </div>

      <div className="deck-shelf" data-capability="export-wav" data-operation="tool-spec" data-state={exportState}>
        <button
          type="button"
          className="btn btn-secondary"
          data-tool="export"
          data-jtbd-action="export-wav"
          onClick={() => void exportWav()}
          disabled={exportState === "working"}
        >
          {t.exportLabel}
        </button>
        <p className="shelf-result" data-tool-output role="status">
          {exportText}
        </p>
        {wavePath ? (
          <svg className="wave" viewBox="0 0 140 36" aria-hidden="true" focusable="false">
            <path d={wavePath} fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1" />
          </svg>
        ) : null}
        {exportDone && exportState === "success" ? (
          <p className="shelf-upsell">
            {t.exportUpsell}{" "}
            <a className="quiet-link" href="/pricing/">
              {t.upsellLink}
            </a>
          </p>
        ) : null}
      </div>

      <div className="deck-shelf" data-capability="save-open" data-operation="tool-spec" data-state={saveRootState}>
        <button type="button" className="btn btn-secondary" data-tool="save" onClick={saveNow}>
          {t.saveLabel}
        </button>
        <button type="button" className="btn btn-secondary" data-tool="save-project" onClick={downloadProject}>
          {t.saveProjectLabel}
        </button>
        <button type="button" className="btn btn-secondary" data-tool="open" onClick={onOpenClick}>
          {t.openLabel}
        </button>
        <input
          ref={fileRef}
          className="file-input" aria-label={t.openAria}
          type="file"
          accept=".json,application/json,.beat"
          data-tool-input="project-file"
          onChange={onFilePicked}
        />
        <button type="button" className="btn btn-ghost" data-tool="clear" onClick={clearGrid}>
          {t.clearLabel}
        </button>
        {openError ? (
          <p className="save-error" role="alert">
            {openError}
          </p>
        ) : null}
        <p className="save-status" data-tool="save-status" data-tool-output role="status">
          {saveStatusText}
        </p>
      </div>

      <div className="deck-foot">
        <button type="button" className="quiet-link" data-tool="share" onClick={share}>
          {t.shareLabel}
        </button>
        <button type="button" className="quiet-link" onClick={reloadDemo}>
          {t.reloadDemoLabel}
        </button>
        <span className="legend">{t.legend}</span>
      </div>
      <p className="deck-toast" role="status" aria-live="polite">
        {toast}
      </p>
    </section>
  );
}
