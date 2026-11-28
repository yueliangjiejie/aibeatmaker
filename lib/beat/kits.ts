// Kit and track definitions for the Beatmaker step sequencer.
// Every sound is synthesized in the visitor's browser from these parameters:
// there are no audio files to download, and nothing is uploaded.

export type RoleId =
  | "kick"
  | "snare"
  | "clap"
  | "hatClosed"
  | "hatOpen"
  | "tom"
  | "rim"
  | "cowbell";

export interface SoundParams {
  /** pitched body: start frequency, Hz */
  f0: number;
  /** pitched body: end frequency, Hz */
  f1: number;
  /** seconds over which the pitch falls */
  drop: number;
  /** total voiced length of the pitched body, seconds */
  dur: number;
  /** noise band-pass centre, Hz (0 = no noise voice) */
  nf: number;
  /** noise band-pass Q */
  nq: number;
  /** noise decay, seconds */
  ndur: number;
  /** noise attack bursts before the main body (clap) */
  bursts: number;
  /** tone frequency, Hz (0 = no tone voice) */
  tf: number;
  /** second tone frequency for interval roles (cowbell), 0 = unused */
  tf2: number;
  /** tone decay, seconds */
  tdur: number;
  ttype: OscillatorType;
  /** 0..1 attack click amount */
  click: number;
  /** overall level of this voice */
  gain: number;
}

export interface VariantDef {
  name: string;
  tweak: Partial<SoundParams>;
}

export interface RoleDef {
  id: RoleId;
  name: string;
  /** compact label shown in the 64px label column on narrow screens */
  short: string;
  /** pad colour for this track, from the site palette */
  color: string;
  variants: [VariantDef, VariantDef];
}

export interface KitDef {
  id: string;
  name: string;
  premium?: boolean;
  taste: Partial<Record<RoleId, Partial<SoundParams>>>;
}

export const BASE_PARAMS: Record<RoleId, SoundParams> = {
  kick: {
    f0: 150, f1: 44, drop: 0.09, dur: 0.42,
    nf: 3000, nq: 1, ndur: 0.02, bursts: 1,
    tf: 0, tf2: 0, tdur: 0, ttype: "sine",
    click: 0.4, gain: 1,
  },
  snare: {
    f0: 0, f1: 0, drop: 0, dur: 0,
    nf: 1800, nq: 0.9, ndur: 0.16, bursts: 1,
    tf: 185, tf2: 0, tdur: 0.11, ttype: "triangle",
    click: 0.3, gain: 0.9,
  },
  clap: {
    f0: 0, f1: 0, drop: 0, dur: 0,
    nf: 1100, nq: 1.4, ndur: 0.22, bursts: 3,
    tf: 0, tf2: 0, tdur: 0, ttype: "sine",
    click: 0, gain: 0.8,
  },
  hatClosed: {
    f0: 0, f1: 0, drop: 0, dur: 0,
    nf: 8200, nq: 2.2, ndur: 0.055, bursts: 1,
    tf: 0, tf2: 0, tdur: 0, ttype: "sine",
    click: 0, gain: 0.5,
  },
  hatOpen: {
    f0: 0, f1: 0, drop: 0, dur: 0,
    nf: 7600, nq: 1.6, ndur: 0.4, bursts: 1,
    tf: 0, tf2: 0, tdur: 0, ttype: "sine",
    click: 0, gain: 0.45,
  },
  tom: {
    f0: 210, f1: 112, drop: 0.16, dur: 0.32,
    nf: 400, nq: 1, ndur: 0.05, bursts: 1,
    tf: 0, tf2: 0, tdur: 0, ttype: "sine",
    click: 0.1, gain: 0.85,
  },
  rim: {
    f0: 0, f1: 0, drop: 0, dur: 0,
    nf: 4300, nq: 6, ndur: 0.045, bursts: 1,
    tf: 1750, tf2: 0, tdur: 0.03, ttype: "square",
    click: 0.2, gain: 0.6,
  },
  cowbell: {
    f0: 0, f1: 0, drop: 0, dur: 0,
    nf: 0, nq: 1, ndur: 0, bursts: 1,
    tf: 540, tf2: 845, tdur: 0.24, ttype: "square",
    click: 0, gain: 0.5,
  },
};

export const ROLES: RoleDef[] = [
  {
    id: "kick", name: "Kick", short: "Kick", color: "var(--track-kick)",
    variants: [
      { name: "Tight", tweak: {} },
      { name: "Roomy", tweak: { f1: 38, dur: 0.6, drop: 0.14, click: 0.15 } },
    ],
  },
  {
    id: "snare", name: "Snare", short: "Snare", color: "var(--track-snare)",
    variants: [
      { name: "Crisp", tweak: {} },
      { name: "Fat", tweak: { nf: 900, ndur: 0.26, tf: 150, tdur: 0.16 } },
    ],
  },
  {
    id: "clap", name: "Clap", short: "Clap", color: "#ff8f6b",
    variants: [
      { name: "Dry", tweak: { bursts: 2, ndur: 0.15 } },
      { name: "Wide", tweak: { bursts: 4, ndur: 0.3 } },
    ],
  },
  {
    id: "hatClosed", name: "Hat closed", short: "Hat", color: "var(--track-hat)",
    variants: [
      { name: "Tick", tweak: {} },
      { name: "Soft", tweak: { nf: 6500, ndur: 0.04, gain: 0.38 } },
    ],
  },
  {
    id: "hatOpen", name: "Hat open", short: "Open", color: "#8fd9c8",
    variants: [
      { name: "Bright", tweak: {} },
      { name: "Dark", tweak: { nf: 6000, ndur: 0.5 } },
    ],
  },
  {
    id: "tom", name: "Tom", short: "Tom", color: "var(--track-perc)",
    variants: [
      { name: "Hi", tweak: {} },
      { name: "Low", tweak: { f0: 150, f1: 82, dur: 0.45 } },
    ],
  },
  {
    id: "rim", name: "Rim", short: "Rim", color: "#c9c26a",
    variants: [
      { name: "Click", tweak: {} },
      { name: "Snap", tweak: { nf: 5200, tf: 2200, tdur: 0.04 } },
    ],
  },
  {
    id: "cowbell", name: "Cowbell", short: "Bell", color: "#d88f6a",
    variants: [
      { name: "Ring", tweak: {} },
      { name: "Mute", tweak: { tdur: 0.12, gain: 0.4 } },
    ],
  },
];

export const ROLE_IDS: RoleId[] = ROLES.map((r) => r.id);

export const ROLE_BY_ID: Record<RoleId, RoleDef> = ROLES.reduce(
  (acc, r) => {
    acc[r.id] = r;
    return acc;
  },
  {} as Record<RoleId, RoleDef>,
);

export const SOUND_COUNT = ROLES.length * 2;

export const FREE_KITS: KitDef[] = [
  { id: "acoustic", name: "Acoustic", taste: {} },
  {
    id: "synth",
    name: "Synth",
    taste: {
      kick: { f0: 170, f1: 52, dur: 0.28, drop: 0.05, click: 0.7 },
      snare: { nf: 2400, ndur: 0.11, tf: 260, tdur: 0.08 },
      hatClosed: { nf: 9500, ndur: 0.04, gain: 0.45 },
      hatOpen: { nf: 9000, ndur: 0.3 },
      clap: { ndur: 0.16 },
      tom: { f0: 240, f1: 130 },
      rim: { nf: 5000 },
      cowbell: { tf: 620, tf2: 930, tdur: 0.2 },
    },
  },
  {
    id: "hiphop",
    name: "Hip hop",
    taste: {
      kick: { f1: 40, dur: 0.5, drop: 0.12, click: 0.25 },
      snare: { nf: 1400, ndur: 0.2, tf: 175 },
      hatClosed: { nf: 7500, ndur: 0.06, gain: 0.42 },
      hatOpen: { ndur: 0.45 },
      clap: { ndur: 0.24 },
    },
  },
  {
    id: "boombap",
    name: "Boom bap",
    taste: {
      kick: { f0: 140, f1: 46, dur: 0.35, click: 0.5 },
      snare: { nf: 1600, nq: 1.2, ndur: 0.18, tf: 200 },
      hatClosed: { nf: 7000, ndur: 0.05, gain: 0.4 },
      tom: { f0: 190, f1: 100 },
    },
  },
  {
    id: "trap",
    name: "Trap",
    taste: {
      kick: { f0: 120, f1: 34, dur: 0.7, drop: 0.2, click: 0.2 },
      snare: { nf: 1500, ndur: 0.24, tf: 160, tdur: 0.1 },
      hatClosed: { nf: 9800, ndur: 0.035, gain: 0.5 },
      hatOpen: { ndur: 0.35 },
      clap: { ndur: 0.28 },
    },
  },
  {
    id: "lofi",
    name: "Lofi",
    taste: {
      kick: { f0: 130, f1: 48, dur: 0.45, click: 0.1 },
      snare: { nf: 1200, ndur: 0.24, tf: 165, tdur: 0.14 },
      hatClosed: { nf: 5500, ndur: 0.07, gain: 0.32 },
      hatOpen: { nf: 4800, ndur: 0.42, gain: 0.3 },
      tom: { f0: 170, f1: 90 },
      cowbell: { gain: 0.35 },
    },
  },
  {
    id: "house",
    name: "House",
    taste: {
      kick: { f0: 160, f1: 46, dur: 0.28, drop: 0.06, click: 0.6 },
      snare: { nf: 2000, ndur: 0.14 },
      clap: { ndur: 0.2 },
      hatClosed: { nf: 9500, ndur: 0.045, gain: 0.48 },
      hatOpen: { nf: 8500, ndur: 0.32, gain: 0.5 },
    },
  },
  {
    id: "dnb",
    name: "Drum & bass",
    taste: {
      kick: { f0: 145, f1: 50, dur: 0.24, drop: 0.05, click: 0.65 },
      snare: { nf: 2100, ndur: 0.14, tf: 220 },
      hatClosed: { nf: 9000, ndur: 0.04 },
      hatOpen: { ndur: 0.3 },
      rim: { nf: 4800 },
    },
  },
];

export const PREMIUM_KITS: KitDef[] = [
  {
    id: "808-room", name: "808 Room", premium: true,
    taste: {
      kick: { f0: 110, f1: 30, dur: 0.9, drop: 0.25, click: 0.1 },
      snare: { nf: 1000, ndur: 0.3, tf: 140 },
      hatClosed: { nf: 6000, ndur: 0.06, gain: 0.3 },
    },
  },
  {
    id: "lofi-tape", name: "Lofi Tape", premium: true,
    taste: {
      kick: { f0: 125, f1: 42, dur: 0.5, click: 0.08 },
      snare: { nf: 1100, ndur: 0.28, tf: 160, tdur: 0.16 },
      hatClosed: { nf: 5000, ndur: 0.08, gain: 0.3 },
      hatOpen: { nf: 4400, ndur: 0.45, gain: 0.28 },
    },
  },
  {
    id: "jungle", name: "Jungle", premium: true,
    taste: {
      kick: { dur: 0.2, click: 0.7 },
      snare: { nf: 2500, ndur: 0.12, tf: 230 },
      hatOpen: { ndur: 0.25 },
      rim: { nf: 5200 },
    },
  },
  {
    id: "jersey", name: "Jersey Club", premium: true,
    taste: {
      kick: { f0: 165, f1: 50, dur: 0.22, drop: 0.05, click: 0.7 },
      clap: { bursts: 4, ndur: 0.18 },
      hatClosed: { nf: 9000, ndur: 0.035, gain: 0.5 },
    },
  },
  {
    id: "afro", name: "Afrobeat", premium: true,
    taste: {
      kick: { f0: 150, f1: 48, dur: 0.3 },
      tom: { f0: 230, f1: 120, dur: 0.3 },
      rim: { nf: 4600 },
      clap: { ndur: 0.2 },
    },
  },
  {
    id: "reggaeton", name: "Reggaeton", premium: true,
    taste: {
      kick: { f0: 140, f1: 44, dur: 0.32 },
      snare: { nf: 1300, ndur: 0.2 },
      hatClosed: { nf: 8000, ndur: 0.05 },
    },
  },
  {
    id: "techno", name: "Techno", premium: true,
    taste: {
      kick: { f0: 165, f1: 45, dur: 0.25, click: 0.8 },
      hatClosed: { nf: 10000, ndur: 0.03, gain: 0.45 },
      rim: { nf: 5500 },
    },
  },
  {
    id: "synthwave", name: "Synthwave", premium: true,
    taste: {
      kick: { f0: 150, f1: 50, dur: 0.3, click: 0.4 },
      snare: { nf: 1800, ndur: 0.18, tf: 230 },
      tom: { f0: 260, f1: 140 },
      cowbell: { tf: 620, tf2: 920, tdur: 0.3 },
    },
  },
  {
    id: "garage", name: "UK Garage", premium: true,
    taste: {
      kick: { f0: 155, f1: 48, dur: 0.24, click: 0.6 },
      hatOpen: { ndur: 0.22, gain: 0.5 },
      snare: { nf: 1900, ndur: 0.13 },
    },
  },
  {
    id: "orchestral", name: "Orchestral", premium: true,
    taste: {
      kick: { f0: 100, f1: 36, dur: 0.6, click: 0.3 },
      snare: { nf: 2000, nq: 1.1, ndur: 0.16, tf: 0, tdur: 0 },
      tom: { f0: 180, f1: 90, dur: 0.5 },
      cowbell: { tf: 520, tf2: 780, tdur: 0.5, gain: 0.4 },
    },
  },
  {
    id: "marching", name: "Marching Drum", premium: true,
    taste: {
      snare: { nf: 2400, ndur: 0.1, tf: 240, tdur: 0.06, click: 0.5 },
      kick: { f0: 120, f1: 50, dur: 0.3, click: 0.6 },
      tom: { f0: 200, f1: 110 },
      rim: { nf: 5000 },
    },
  },
  {
    id: "experimental", name: "Experimental", premium: true,
    taste: {
      kick: { f0: 90, f1: 28, dur: 0.8, drop: 0.3, click: 0 },
      snare: { nf: 800, ndur: 0.4, tf: 120 },
      hatClosed: { nf: 4000, ndur: 0.1, gain: 0.3 },
      cowbell: { tf: 420, tf2: 630, tdur: 0.6 },
    },
  },
];

export const ALL_KITS: KitDef[] = [...FREE_KITS, ...PREMIUM_KITS];

export function getKit(id: string): KitDef | undefined {
  return ALL_KITS.find((k) => k.id === id);
}

export function kitLabel(kit: KitDef): string {
  return `${kit.name} (${SOUND_COUNT} sounds)`;
}

/** Merge the role base, the kit's taste and the chosen variant into one voice. */
export function soundParamsFor(
  kit: KitDef,
  role: RoleId,
  variant: 0 | 1,
): SoundParams {
  const base = BASE_PARAMS[role];
  const taste = kit.taste[role] ?? {};
  const tweak = ROLES.find((r) => r.id === role)?.variants[variant].tweak ?? {};
  return { ...base, ...taste, ...tweak };
}

export function variantName(role: RoleId, variant: 0 | 1): string {
  return ROLE_BY_ID[role].variants[variant].name;
}
