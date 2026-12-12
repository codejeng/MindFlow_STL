// ─── Identity Door data & generation ─────────────────────────────────────────
//
// Each door in a game is one unique theme. A game with N players has 2N doors:
// N identity doors (one per player) and N decoy doors.
// A player's identity door is drawn from the themes linked to the traits they
// picked in the registration questionnaire, so friends can later reason about
// "whose door is whose" from what they learn about each other during play.

export type DoorThemeId =
  | "heart" | "sun" | "puzzle" | "compass" | "moon" | "bloom" | "magic"
  | "melody" | "wisdom" | "mountain" | "forest" | "ocean" | "cloud" | "wind";

export interface DoorTheme {
  id: DoorThemeId;
  name: string;    // short English name shown on the door plate
  nameTh: string;  // Thai name
  color: string;   // door body colour
  dark: string;    // shading / planks
}

export const DOOR_THEMES: Record<DoorThemeId, DoorTheme> = {
  heart:    { id: "heart",    name: "Heart",    nameTh: "หัวใจ",     color: "#E68A86", dark: "#C4615D" },
  sun:      { id: "sun",      name: "Sun",      nameTh: "ตะวัน",     color: "#F0B653", dark: "#CC8F2C" },
  puzzle:   { id: "puzzle",   name: "Puzzle",   nameTh: "ปริศนา",    color: "#6E95C9", dark: "#4B70A3" },
  compass:  { id: "compass",  name: "Compass",  nameTh: "เข็มทิศ",   color: "#DD8A5E", dark: "#B5653A" },
  moon:     { id: "moon",     name: "Moon",     nameTh: "จันทรา",    color: "#7C86C2", dark: "#5A639E" },
  bloom:    { id: "bloom",    name: "Bloom",    nameTh: "ดอกไม้บาน", color: "#E59BB4", dark: "#C27390" },
  magic:    { id: "magic",    name: "Magic",    nameTh: "เวทมนตร์",  color: "#A98AD6", dark: "#8466B3" },
  melody:   { id: "melody",   name: "Melody",   nameTh: "ท่วงทำนอง", color: "#CF86C0", dark: "#AA609B" },
  wisdom:   { id: "wisdom",   name: "Wisdom",   nameTh: "ปัญญา",     color: "#B88A63", dark: "#946642" },
  mountain: { id: "mountain", name: "Mountain", nameTh: "ขุนเขา",    color: "#8FA37E", dark: "#6C805B" },
  forest:   { id: "forest",   name: "Forest",   nameTh: "ป่าไม้",    color: "#6FAE7C", dark: "#4E8A5B" },
  ocean:    { id: "ocean",    name: "Ocean",    nameTh: "ทะเล",      color: "#5AAFB4", dark: "#3A8A8F" },
  cloud:    { id: "cloud",    name: "Cloud",    nameTh: "ปุยเมฆ",    color: "#8DBCE0", dark: "#6597BD" },
  wind:     { id: "wind",     name: "Wind",     nameTh: "สายลม",     color: "#7CC4A8", dark: "#579F84" },
};

export const ALL_DOOR_THEME_IDS = Object.keys(DOOR_THEMES) as DoorThemeId[];

// ─── Registration questionnaire ──────────────────────────────────────────────

export type TraitId = "helpful" | "analytical" | "sensitive" | "expressive" | "curious" | "other";

export interface TraitOption {
  id: TraitId;
  label: string;
  themes: DoorThemeId[]; // candidate identity doors for this trait
}

export const TRAITS: TraitOption[] = [
  { id: "helpful",    label: "ชอบช่วยเหลือผู้อื่น",     themes: ["heart", "sun"] },
  { id: "analytical", label: "คิดวิเคราะห์เป็นระบบ",    themes: ["puzzle", "compass"] },
  { id: "sensitive",  label: "อ่อนไหว ใส่ใจความรู้สึก", themes: ["moon", "bloom"] },
  { id: "expressive", label: "กล้าแสดงออก",            themes: ["magic", "melody"] },
  { id: "curious",    label: "ชอบเรียนรู้สิ่งใหม่",      themes: ["wisdom", "mountain"] },
  { id: "other",      label: "อื่น ๆ",                  themes: ["forest", "ocean", "cloud", "wind"] },
];

// ─── Generation ──────────────────────────────────────────────────────────────

export interface GameDoor {
  id: DoorThemeId;
  ownerId: string | null; // null = decoy door
}

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function shuffle<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Pick a unique identity door for a player, preferring themes linked to their traits. */
export function pickIdentityDoor(traits: TraitId[], usedIds: DoorThemeId[]): DoorThemeId {
  const used = new Set(usedIds);
  const candidates = TRAITS
    .filter((t) => traits.includes(t.id))
    .flatMap((t) => t.themes)
    .filter((id) => !used.has(id));
  if (candidates.length > 0) return pickRandom(candidates);
  const free = ALL_DOOR_THEME_IDS.filter((id) => !used.has(id));
  return pickRandom(free);
}

/**
 * Build the full 2N door set: every identity door plus as many decoys,
 * shuffled so position gives nothing away.
 */
export function buildGameDoors(identity: { playerId: string; doorId: DoorThemeId }[]): GameDoor[] {
  const used = new Set(identity.map((d) => d.doorId));
  const decoyIds = shuffle(ALL_DOOR_THEME_IDS.filter((id) => !used.has(id))).slice(0, identity.length);
  return shuffle<GameDoor>([
    ...identity.map((d) => ({ id: d.doorId, ownerId: d.playerId })),
    ...decoyIds.map((id) => ({ id, ownerId: null })),
  ]);
}

/** Letter shown on the puzzle grid. Follows the shuffled order, so it is stable for the whole game. */
export function doorLetter(index: number): string {
  return String.fromCharCode(65 + index);
}

/** player id -> door they were matched with */
export type DoorGuess = Record<string, DoorThemeId>;

/** Every player's door has to be right in the same attempt. */
export function isGuessCorrect(doors: GameDoor[], guess: DoorGuess): boolean {
  const owned = doors.filter((d) => d.ownerId !== null);
  return owned.length > 0 && owned.every((d) => guess[d.ownerId as string] === d.id);
}

export function makeRoomId(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return "MF-" + Array.from({ length: 4 }, () => pickRandom(chars.split(""))).join("");
}
