// ─── Identity doors in a game ────────────────────────────────────────────────
//
// A game with N players has 2N doors: one drawn from each player's profile (see
// doorProfile.ts) and as many made-up decoys. Friends work out whose door is whose
// from how each door looks, its riddle, and what they learn about each other.

import { looksSame, makeDecoyProfile, type DoorProfile } from "@/data/doorProfile";

export interface GameDoor {
  id: string;
  ownerId: string | null; // null = decoy door
  profile: DoorProfile;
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

/** Every player's door plus as many decoys, shuffled so position and id give nothing away. */
export function buildGameDoors(owners: { playerId: string; profile: DoorProfile }[]): GameDoor[] {
  const taken = owners.map((o) => o.profile);
  const decoys = owners.map((o) => {
    const profile = makeDecoyProfile(o.profile, taken);
    taken.push(profile);
    return profile;
  });
  return shuffle([
    ...owners.map((o) => ({ ownerId: o.playerId as string | null, profile: o.profile })),
    ...decoys.map((profile) => ({ ownerId: null, profile })),
  ]).map((door, i) => ({ ...door, id: `door-${i + 1}` }));
}

/** Letter shown on the puzzle grid. Follows the shuffled order, so it is stable for the whole game. */
export function doorLetter(index: number): string {
  return String.fromCharCode(65 + index);
}

/** player id -> id of the door they were matched with */
export type DoorGuess = Record<string, string>;

/** How many players are matched with their own door, or with one that looks exactly like it. */
export function countRight(doors: GameDoor[], guess: DoorGuess): number {
  return doors.filter((door) => {
    const chosen = door.ownerId !== null && doors.find((d) => d.id === guess[door.ownerId as string]);
    return !!chosen && (chosen.id === door.id || looksSame(chosen.profile, door.profile));
  }).length;
}

/** Every player's door has to be right in the same attempt. */
export function isGuessCorrect(doors: GameDoor[], guess: DoorGuess): boolean {
  const owned = doors.filter((d) => d.ownerId !== null).length;
  return owned > 0 && countRight(doors, guess) === owned;
}

export function makeRoomId(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return "MF-" + Array.from({ length: 4 }, () => pickRandom(chars.split(""))).join("");
}
