// ─── Winner of Mindflow ──────────────────────────────────────────────────────
//
// Only used when everyone left the maze. Coins are counted on the board and
// typed in once at the end; support points come from Game Master help.

export interface ScoreInput { id: string; coins: number; support: number }

export interface RankedScore extends ScoreInput { total: number; rank: number }

/** Highest total first. Equal totals share a rank and the next rank is skipped: 1, 1, 3. */
export function rankScores(scores: ScoreInput[]): RankedScore[] {
  const withTotals = scores.map((s) => ({ ...s, total: s.coins + s.support }));
  return withTotals
    .map((s) => ({ ...s, rank: 1 + withTotals.filter((o) => o.total > s.total).length }))
    .sort((a, b) => a.rank - b.rank);
}
