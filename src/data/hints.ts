// ─── Hint System rules ───────────────────────────────────────────────────────
//
// Two hints, asked for from inside the Door Puzzle. Heart Coins live on the
// physical board: the app only says what a hint costs and never keeps a balance.

import { DOOR_THEMES, doorLetter, type DoorGuess, type DoorThemeId, type GameDoor } from "@/data/doors";

export type HintKind = "count" | "eliminate";

/** Heart Coins to pay on the board. */
export const HINT_COST: Record<HintKind, number> = { count: 1, eliminate: 2 };

/** Doors crossed out by one "eliminate" hint. */
export const DOORS_PER_ELIMINATION = 2;

export interface HintRecord {
  playerId: string;              // who asked; only shown to them
  kind: HintKind;
  text: string;
  eliminated: DoorThemeId[];     // decoys crossed out ("eliminate")
  guess: DoorGuess | null;       // the answer that was checked ("count")
}

export function eliminatedDoors(playerId: string, history: HintRecord[]): DoorThemeId[] {
  return history.filter((h) => h.playerId === playerId).flatMap((h) => h.eliminated);
}

// ─── How many are right ──────────────────────────────────────────────────────

/** Says how many doors are matched correctly, never which ones. */
export function buildCountHint(playerId: string, doors: GameDoor[], guess: DoorGuess): HintRecord {
  const owned = doors.filter((d) => d.ownerId !== null);
  const right = owned.filter((d) => guess[d.ownerId as string] === d.id).length;
  return {
    playerId, kind: "count", eliminated: [], guess: { ...guess },
    text: `ทายถูก ${right} จาก ${owned.length} คน`,
  };
}

export function sameGuess(a: DoorGuess, b: DoorGuess): boolean {
  const ids = Object.keys(a);
  return ids.length === Object.keys(b).length && ids.every((id) => a[id] === b[id]);
}

// ─── Cross out decoy doors ───────────────────────────────────────────────────

function decoysLeft(playerId: string, doors: GameDoor[], history: HintRecord[]): number[] {
  const gone = eliminatedDoors(playerId, history);
  return doors.flatMap((d, i) => (d.ownerId === null && !gone.includes(d.id) ? [i] : []));
}

/** How many decoys the next hint removes. One decoy always stays in play. */
export function eliminationCount(playerId: string, doors: GameDoor[], history: HintRecord[]): number {
  return Math.min(DOORS_PER_ELIMINATION, Math.max(0, decoysLeft(playerId, doors, history).length - 1));
}

export function buildEliminationHint(playerId: string, doors: GameDoor[], history: HintRecord[]): HintRecord | null {
  const count = eliminationCount(playerId, doors, history);
  if (count === 0) return null;
  const pool = decoysLeft(playerId, doors, history);
  const picked: number[] = [];
  while (picked.length < count) {
    picked.push(...pool.splice(Math.floor(Math.random() * pool.length), 1));
  }
  picked.sort((a, b) => a - b);
  const names = picked.map((i) => `${doorLetter(i)} ${DOOR_THEMES[doors[i].id].nameTh}`);
  return {
    playerId, kind: "eliminate", guess: null,
    eliminated: picked.map((i) => doors[i].id),
    text: `ตัดออกแล้ว: ${names.join(" และ ")}`,
  };
}
