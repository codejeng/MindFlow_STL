// ─── Reflection score sheets ─────────────────────────────────────────────────
//
// During the game every player fills in one paper sheet: a score per card, for
// themselves and for each friend, in three dimensions. Scores are kept one by one
// (not as totals) so they can be checked against the paper and recalculated.

export type DimensionId = "communication" | "selfAwareness" | "socialInsight";

export interface Dimension { id: DimensionId; label: string; short: string; english: string }

export const DIMENSIONS: Dimension[] = [
  { id: "communication", label: "การสื่อสารและรับฟัง", short: "การสื่อสารและรับฟัง", english: "Open-ended Communication" },
  { id: "selfAwareness", label: "การรู้จักและเข้าใจตนเอง", short: "การเข้าใจตนเอง", english: "Self-Awareness" },
  { id: "socialInsight", label: "การเข้าใจผู้อื่นและมองเห็นมุมมองที่แตกต่าง", short: "การเข้าใจผู้อื่น", english: "Social Insight" },
];

export const dimensionOf = (id: DimensionId): Dimension => DIMENSIONS.find((d) => d.id === id) as Dimension;

/** What one card can score. The Johari cut-off is the middle of this range. */
export const CARD_SCORES = [1, 2, 3];
export const MAX_SCORE = 3;
export const HIGH_FROM = 2;

export type Scores = Record<DimensionId, number[]>;
export const emptyScores = (): Scores => ({ communication: [], selfAwareness: [], socialInsight: [] });

export interface ScoreSheet { evaluatorId: string; targetId: string; scores: Scores }

export const findSheet = (sheets: ScoreSheet[], evaluatorId: string, targetId: string) =>
  sheets.find((s) => s.evaluatorId === evaluatorId && s.targetId === targetId);

/** Own sheet first, then every friend. */
export const targetsFor = <T extends { id: string }>(players: T[], evaluatorId: string): T[] =>
  [...players.filter((p) => p.id === evaluatorId), ...players.filter((p) => p.id !== evaluatorId)];

export const hasFinishedSheet = (players: { id: string }[], sheets: ScoreSheet[], evaluatorId: string) =>
  players.every((p) => findSheet(sheets, evaluatorId, p.id));

// ─── Calculation ─────────────────────────────────────────────────────────────

export interface Tally { total: number; count: number; average: number }

/** null means nobody scored it, which is not the same as scoring low. */
export function tally(entries: number[]): Tally | null {
  if (entries.length === 0) return null;
  const total = entries.reduce((sum, n) => sum + n, 0);
  return { total, count: entries.length, average: total / entries.length };
}

export type JohariArea = "open" | "blind" | "hidden" | "unknown";

/** Compares how high each side scored the same dimension. */
export function johariArea(self: Tally | null, peer: Tally | null): JohariArea | null {
  if (!self || !peer) return null;
  const selfHigh = self.average >= HIGH_FROM;
  const peerHigh = peer.average >= HIGH_FROM;
  if (selfHigh) return peerHigh ? "open" : "hidden";
  return peerHigh ? "blind" : "unknown";
}

export interface DimensionResult { dimension: DimensionId; self: Tally | null; peer: Tally | null; area: JohariArea | null }

const compare = (selfSheets: ScoreSheet[], peerSheets: ScoreSheet[]): DimensionResult[] =>
  DIMENSIONS.map(({ id }) => {
    const self = tally(selfSheets.flatMap((s) => s.scores[id]));
    const peer = tally(peerSheets.flatMap((s) => s.scores[id]));
    return { dimension: id, self, peer, area: johariArea(self, peer) };
  });

export const playerResults = (sheets: ScoreSheet[], playerId: string): DimensionResult[] => {
  const about = sheets.filter((s) => s.targetId === playerId);
  return compare(about.filter((s) => s.evaluatorId === playerId), about.filter((s) => s.evaluatorId !== playerId));
};

export interface GroupDimension extends DimensionResult { areas: Record<JohariArea, number> }

/** Averages and head counts only, so it never shows who scored what. */
export const groupResults = (sheets: ScoreSheet[], playerIds: string[]): GroupDimension[] => {
  const each = playerIds.map((id) => playerResults(sheets, id));
  return compare(sheets.filter((s) => s.evaluatorId === s.targetId), sheets.filter((s) => s.evaluatorId !== s.targetId))
    .map((result, i) => {
      const areas: Record<JohariArea, number> = { open: 0, blind: 0, hidden: 0, unknown: 0 };
      each.forEach((r) => { const area = r[i].area; if (area) areas[area] += 1; });
      return { ...result, areas };
    });
};

// ─── Johari Window wording ───────────────────────────────────────────────────

export interface AreaText { id: JohariArea; title: string; english: string; meaning: string; advice: string }

export const JOHARI_AREAS: AreaText[] = [
  { id: "open", title: "พื้นที่เปิดเผย", english: "Open Area", meaning: "สิ่งที่ทั้งคุณและเพื่อนเห็นตรงกัน",
    advice: "ทั้งคุณและเพื่อนเห็นด้านนี้ชัดเจน ใช้ช่วยคนรอบตัวต่อได้เลย" },
  { id: "blind", title: "พื้นที่จุดบอด", english: "Blind Area", meaning: "สิ่งที่เพื่อนเห็น แต่คุณอาจไม่เห็น",
    advice: "เพื่อนเห็นด้านนี้ในตัวคุณมากกว่าที่คุณเห็น ลองถามเพื่อนว่าเห็นจากเรื่องไหน" },
  { id: "hidden", title: "พื้นที่ซ่อนเร้น", english: "Hidden Area", meaning: "สิ่งที่คุณรู้ แต่เพื่อนไม่รู้",
    advice: "คุณรู้ว่าตัวเองมีด้านนี้ แต่เพื่อนยังไม่ค่อยเห็น ลองเล่าหรือแสดงออกให้มากขึ้น" },
  { id: "unknown", title: "พื้นที่ไม่รู้", english: "Unknown Area", meaning: "สิ่งที่ทั้งคุณและเพื่อนยังไม่รู้",
    advice: "ทั้งคุณและเพื่อนยังไม่เห็นด้านนี้ชัด ลองหาโอกาสฝึกและค้นหาไปด้วยกัน" },
];

export const areaText = (id: JohariArea): AreaText => JOHARI_AREAS.find((a) => a.id === id) as AreaText;

export const DISCLAIMER = "ผลนี้เป็นเครื่องมือเพื่อการเรียนรู้และสะท้อนตนเอง ไม่ใช่การวินิจฉัยหรือประเมินบุคลิกภาพทางจิตวิทยา";

// ─── Personal insight ────────────────────────────────────────────────────────

export const SMALL_GOALS: Record<DimensionId, string[]> = {
  communication: [
    "ฟังคนอื่นพูดจนจบก่อนตอบ วันละ 1 ครั้ง",
    "บอกความรู้สึกด้วยประโยค “ฉันรู้สึกว่า...”",
    "ถามต่ออีก 1 คำถามก่อนให้คำแนะนำ",
  ],
  selfAwareness: [
    "ก่อนนอน จดความรู้สึกของวันนี้ 1 อย่าง",
    "หายใจลึก ๆ 3 ครั้งเมื่อเริ่มหงุดหงิด",
    "ถามเพื่อน 1 คนว่าเห็นจุดแข็งอะไรในตัวเรา",
  ],
  socialInsight: [
    "ถามความเห็นคนที่คิดต่างจากเรา สัปดาห์ละ 1 คน",
    "เดาความรู้สึกของคนตรงหน้า แล้วถามว่าใช่ไหม",
    "ก่อนตัดสินใคร ลองคิดเหตุผลอื่นอีก 1 ข้อ",
  ],
};

export interface GrowthPlan { focus: DimensionId; goal: string }

export interface Insight {
  strengths: DimensionId[];        // both sides scored it high, otherwise the top score; empty when all are level
  strengthShared: boolean;
  unnoticed: DimensionId[];        // friends see it, the player may not
  widestGap: { dimension: DimensionId; selfHigher: boolean } | null;
  suggestedFocus: DimensionId;
  focusIsLowest: boolean;          // false when several dimensions share the lowest score
}

const combined = (r: DimensionResult): number => {
  const sides = [r.self, r.peer].filter((t) => t !== null);
  return sides.reduce((sum, t) => sum + t.average, 0) / sides.length;
};

/** null when there is not a single score about this player. */
export function buildInsight(results: DimensionResult[]): Insight | null {
  const scored = results.filter((r) => r.self || r.peer).sort((a, b) => combined(b) - combined(a));
  if (scored.length === 0) return null;

  const shared = scored.filter((r) => r.area === "open");
  const best = scored.filter((r) => combined(r) === combined(scored[0]));
  const allLevel = scored.length > 1 && best.length === scored.length;
  const lowest = scored[scored.length - 1];
  const gaps = scored
    .filter((r) => r.self && r.peer)
    .map((r) => ({ dimension: r.dimension, gap: (r.self?.average ?? 0) - (r.peer?.average ?? 0) }))
    .sort((a, b) => Math.abs(b.gap) - Math.abs(a.gap));

  return {
    strengths: (shared.length > 0 ? shared : allLevel ? [] : best).map((r) => r.dimension),
    strengthShared: shared.length > 0,
    unnoticed: scored.filter((r) => r.area === "blind").map((r) => r.dimension),
    // Under half a point is closer to agreement than to a gap
    widestGap: gaps[0] && Math.abs(gaps[0].gap) >= 0.5
      ? { dimension: gaps[0].dimension, selfHigher: gaps[0].gap > 0 }
      : null,
    suggestedFocus: lowest.dimension,
    focusIsLowest: scored.filter((r) => combined(r) === combined(lowest)).length === 1,
  };
}

const names = (ids: DimensionId[]) => ids.map((id) => dimensionOf(id).short).join(", ");

/** Shared by the insight page and the PDF so both always say the same thing. */
export function insightLines(insight: Insight): { title: string; text: string }[] {
  const lines = [insight.strengths.length === 0 ? {
    title: "ภาพรวมของคุณ",
    text: "ทุกด้านได้คะแนนเท่ากัน ยังไม่มีด้านไหนเด่นกว่าด้านอื่น",
  } : {
    title: "จุดแข็งที่ชัดเจน",
    text: `${names(insight.strengths)} ${insight.strengthShared ? "ทั้งคุณและเพื่อนเห็นตรงกัน" : "เป็นด้านที่เด่นที่สุดของคุณตอนนี้"}`,
  }];
  if (insight.unnoticed.length > 0) {
    lines.push({ title: "สิ่งที่คุณอาจไม่ทันสังเกต", text: `เพื่อนเห็นว่าคุณทำได้ดีเรื่อง${names(insight.unnoticed)} มากกว่าที่คุณให้คะแนนตัวเอง` });
  }
  if (insight.widestGap) {
    const { dimension, selfHigher } = insight.widestGap;
    lines.push({ title: "มุมมองที่ต่างกันมากที่สุด", text: `${dimensionOf(dimension).short} ${selfHigher ? "คุณให้คะแนนตัวเองสูงกว่าเพื่อน" : "เพื่อนให้คะแนนคุณสูงกว่าตัวคุณเอง"}` });
  }
  return lines;
}

export const formatAverage = (t: Tally | null): string => (t ? t.average.toFixed(1) : "-");
