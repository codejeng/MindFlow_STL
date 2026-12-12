// ─── Final Phase rules ───────────────────────────────────────────────────────
//
// Starts once, when the first player leaves the maze, and never restarts.
// A round is one turn for every player, counted from the turn right after that
// first exit. `start` below is the turn number on which the first exit happened.

export const FINAL_ROUNDS = 2;

/** Uses each Game Master gets per round. */
export const ABILITY_USES_PER_ROUND = 2;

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
  round: number;
  outcome: AssistOutcome;
  points: number;
}

export type EndReason = "everyone-out" | "rounds" | "cards" | "stopped";

// ─── Counting ────────────────────────────────────────────────────────────────

/** Turns left to play, the current one included. */
export function finalTurnsLeft(start: number, turnNumber: number, playerCount: number): number {
  const total = FINAL_ROUNDS * playerCount;
  return Math.min(total, Math.max(0, start + total - turnNumber + 1));
}

export function finalRoundsLeft(start: number, turnNumber: number, playerCount: number): number {
  return Math.ceil(finalTurnsLeft(start, turnNumber, playerCount) / playerCount);
}

export function currentFinalRound(start: number, turnNumber: number, playerCount: number): number {
  return Math.min(FINAL_ROUNDS, FINAL_ROUNDS - finalRoundsLeft(start, turnNumber, playerCount) + 1);
}

/** Whether this turn opens a round, which is when ability uses refill. */
export function isRoundStart(start: number, turnNumber: number, playerCount: number): boolean {
  return finalTurnsLeft(start, turnNumber, playerCount) % playerCount === 0;
}

/** Helping someone whose last turn has passed would do nothing. */
export function hasTurnLeft(turnsUntilTheirs: number, turnsLeft: number): boolean {
  return turnsUntilTheirs < turnsLeft;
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
