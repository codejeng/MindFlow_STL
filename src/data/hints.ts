// ─── Hint System rules ───────────────────────────────────────────────────────
//
// Two hints, asked for from inside the Door Puzzle. Heart Coins live on the
// physical board: the app only says what a hint costs and never keeps a balance.

import { symbolName } from "@/data/doorProfile";
import { countRight, doorLetter, type DoorGuess, type GameDoor } from "@/data/doors";

export type HintKind = "count" | "eliminate";

/** Heart Coins to pay on the board. */
export const HINT_COST: Record<HintKind, number> = { count: 1, eliminate: 2 };

/** Doors crossed out by one "eliminate" hint. */
export const DOORS_PER_ELIMINATION = 2;

export interface HintRecord {
  playerId: string;              // who asked; only shown to them
  kind: HintKind;
  text: string;
  eliminated: string[];          // decoys crossed out ("eliminate")
  guess: DoorGuess | null;       // the answer that was checked ("count")
}

export function eliminatedDoors(playerId: string, history: HintRecord[]): string[] {
  return history.filter((h) => h.playerId === playerId).flatMap((h) => h.eliminated);
}

// ─── How many are right ──────────────────────────────────────────────────────

/** Says how many doors are matched correctly, never which ones. */
export function buildCountHint(playerId: string, doors: GameDoor[], guess: DoorGuess): HintRecord {
  const owned = doors.filter((d) => d.ownerId !== null);
  return {
    playerId, kind: "count", eliminated: [], guess: { ...guess },
    text: `ทายถูก ${countRight(doors, guess)} จาก ${owned.length} คน`,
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
  const names = picked.map((i) => `${doorLetter(i)} ${symbolName(doors[i].profile)}`);
  return {
    playerId, kind: "eliminate", guess: null,
    eliminated: picked.map((i) => doors[i].id),
    text: `ตัดออกแล้ว: ${names.join(" และ ")}`,
  };
}
