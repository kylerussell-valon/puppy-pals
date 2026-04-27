export type ToolId =
  | "brush"
  | "soap"
  | "towel"
  | "milk"
  | "kibble"
  | "kong"
  | "treat";

export type AccessoryId = "bow" | "crown" | "bandana" | null;
export type BedId = "cloud" | "donut" | "plaid";

export type PetMood =
  | "idle"
  | "sitting"
  | "rolling"
  | "speaking"
  | "bathing"
  | "eating"
  | "sleeping";

export interface Stats {
  hunger: number;
  clean: number;
  dry: number;
  brushed: number;
  happy: number;
}

export interface FloatingFx {
  id: number;
  kind: "heart" | "sparkle" | "bubble" | "musicnote";
  x: number;
  y: number;
}

export interface GameState {
  stats: Stats;
  selectedTool: ToolId | null;
  mood: PetMood;
  accessory: AccessoryId;
  bed: BedId;
  fx: FloatingFx[];
  screen: "title" | "play" | "tricks" | "closet";
  bathBubbles: boolean;
}

export const STAT_KEYS: (keyof Stats)[] = [
  "hunger",
  "clean",
  "dry",
  "brushed",
  "happy",
];

export const STAT_LABELS: Record<keyof Stats, string> = {
  hunger: "Tummy",
  clean: "Clean",
  dry: "Dry",
  brushed: "Fluffy",
  happy: "Happy",
};

export const STAT_COLORS: Record<keyof Stats, string> = {
  hunger: "#ffb84d",
  clean: "#7ed4ff",
  dry: "#ffd966",
  brushed: "#ff9ec7",
  happy: "#a4e87a",
};

export const STAT_EMOJI: Record<keyof Stats, string> = {
  hunger: "🍖",
  clean: "🫧",
  dry: "💨",
  brushed: "✨",
  happy: "💖",
};
