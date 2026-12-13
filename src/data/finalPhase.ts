// ─── Final Phase rules ───────────────────────────────────────────────────────
//
// Starts once, when the first player leaves the maze, and never restarts.
// The others then have two laps around the physical board. Laps are walked on the
// board, so players keep count and end the game themselves; the app never does.

export const FINAL_LAPS = 2;

/** Uses each Game Master gets, refilled once everyone has had a turn. */
export const ABILITY_USES = 2;

export type AbilityId = "path" | "card";

/**
 * Help is judged when the helped friend's turn ends: did they get out or not?
 * Until then it is pending. A friend who gets out with no pending help did it
 * alone, and nobody scores.
 */
export type AssistOutcome = "pending" | "helped" | "stayed";

export const ASSIST_POINTS: Record<Exclude<AssistOutcome, "pending">, number> = { helped: 3, stayed: 1 };

export interface AbilityRecord {
  playerId: string;   // the Game Master
  ability: AbilityId;
  targetId: string;   // the friend being helped
  outcome: AssistOutcome;
  points: number;
}

export type EndReason = "everyone-out" | "laps" | "cards" | "stopped";

// ─── Ability refill ──────────────────────────────────────────────────────────

/** Whether everyone has had a turn since the last refill. `start` is the turn of the first exit. */
export function isRefillTurn(start: number, turnNumber: number, playerCount: number): boolean {
  return turnNumber > start && (turnNumber - start - 1) % playerCount === 0;
}

// ─── Scoring ─────────────────────────────────────────────────────────────────

/**
 * Closes pending help for one friend, or for everyone when `targetId` is null.
 * Two uses by the same Game Master on the same friend count as one assist.
 */
export function settleAssists(
  history: AbilityRecord[], targetId: string | null, outcome: "helped" | "stayed",
): AbilityRecord[] {
  const paid = new Set<string>();
  return history.map((r) => {
    if (r.outcome !== "pending" || (targetId !== null && r.targetId !== targetId)) return r;
    const key = `${r.playerId}>${r.targetId}`;
    const points = paid.has(key) ? 0 : ASSIST_POINTS[outcome];
    paid.add(key);
    return { ...r, outcome, points };
  });
}

/** Game Masters with help still open on this friend. */
export function pendingHelpers(history: AbilityRecord[], targetId: string): string[] {
  return [...new Set(history.filter((r) => r.outcome === "pending" && r.targetId === targetId).map((r) => r.playerId))];
}

export function supportPoints(history: AbilityRecord[], playerId: string): number {
  return history.filter((r) => r.playerId === playerId).reduce((sum, r) => sum + r.points, 0);
}
