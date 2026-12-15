export type DrillId =
  | "rolls"
  | "shift"
  | "mods"
  | "nav"
  | "numbers"
  | "symbols"
  | "fkeys"
  | "mixed"
  | "polish"
  | "vim";

export type DrillKind = "flow" | "chord";

export type DrillMode = "count" | "time";

export type AppView = "trainer" | "stats";

export type TrainerState = "menu" | "active" | "results";

export interface ChordToken {
  label: string;
  key: string;
  ctrl?: boolean;
  alt?: boolean;
  shift?: boolean;
  requiresFullscreen?: boolean;
}

export interface DrillDefinition {
  id: DrillId;
  label: string;
  shortcut: string;
  kind: DrillKind;
  description: string;
  supportsCaptureMode?: boolean;
  sampleItems: string[];
}

export interface DrillResult {
  id: string;
  drillId: DrillId;
  mode: DrillMode;
  target: number;
  wpm: number;
  cpm: number;
  accuracy: number;
  misfireRate: number;
  completedAt: string;
}
