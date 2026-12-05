// Starter patterns the page offers beside the deck: each card programs the
// grid in one press so a beginner hears a genre in seconds.

import { RoleId } from "./kits";
import type { Project, VelMap } from "./project";
import { emptySteps } from "./project";

export interface PresetDef {
  id: string;
  name: string;
  bpm: number;
  swing: number;
  kit: string;
  steps: Partial<Record<RoleId, number[]>>;
  vel?: VelMap;
}

export const PRESETS: PresetDef[] = [
  {
    id: "hiphop",
    name: "Hip hop",
    bpm: 90,
    swing: 14,
    kit: "hiphop",
    steps: {
      kick: [0, 6, 10],
      snare: [4, 12],
      hatClosed: [0, 2, 4, 6, 8, 10, 12, 14],
      hatOpen: [14],
    },
    vel: { hatClosed: { 0: 0, 8: 0 } },
  },
  {
    id: "trap",
    name: "Trap",
    bpm: 140,
    swing: 4,
    kit: "trap",
    steps: {
      kick: [0, 6, 10],
      snare: [8],
      clap: [8],
      hatClosed: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    },
    vel: { hatClosed: { 0: 0, 4: 0, 8: 0, 12: 0, 2: 2, 6: 2, 10: 2, 14: 2 } },
  },
  {
    id: "lofi",
    name: "Lofi",
    bpm: 70,
    swing: 58,
    kit: "lofi",
    steps: {
      kick: [0, 7],
      snare: [4, 12],
      hatClosed: [0, 4, 8, 12],
      rim: [10],
    },
    vel: { hatClosed: { 0: 2, 8: 0 } },
  },
  {
    id: "boombap",
    name: "Boom bap",
    bpm: 92,
    swing: 8,
    kit: "boombap",
    steps: {
      kick: [0, 10],
      snare: [4, 12],
      hatClosed: [0, 2, 4, 6, 8, 10, 12, 14],
      rim: [7],
    },
  },
];

export function getPreset(id: string): PresetDef | undefined {
  return PRESETS.find((p) => p.id === id);
}

export function projectFromPreset(preset: PresetDef): Project {
  const steps = emptySteps();
  for (const key of Object.keys(preset.steps) as RoleId[]) {
    steps[key] = [...(preset.steps[key] ?? [])];
  }
  return {
    kit: preset.kit,
    bpm: preset.bpm,
    swing: preset.swing,
    triplet: false,
    steps,
    vel: preset.vel ? structuredClone(preset.vel) : {},
    sounds: {},
    name: preset.name,
  };
}
