import { DIMENSIONS, DISCLAIMER, JOHARI_AREAS, MAX_SCORE, areaText, buildInsight, dimensionOf, formatAverage, insightLines, type DimensionResult, type GrowthPlan, type Tally } from "@/data/reflection";
import { canvasToPdf } from "@/utils/imagePdf";
import { radarPoint } from "@/utils/radar";
import { AREA_LOOK } from "./components/areaLook";
import { PEER_COLOR, SELF_COLOR } from "./components/RadarChart";

// One A4 page at 150 dpi
const W = 1240, H = 1754, M = 80;
const INK = "#2C2218", SOFT = "#7A6248", LINE = "#E6DCCB", GREEN = "#4E7B5E";

/** Thai has no spaces between words, so lines are broken with the browser's word list. */
function wrap(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const words = "Segmenter" in Intl
    ? Array.from(new Intl.Segmenter("th", { granularity: "word" }).segment(text), (s) => s.segment)
    : text.split(/(\s+)/);
  const lines: string[] = [];
  let line = "";
  // A single word can still be wider than the line, e.g. a long run without spaces
  for (const piece of words.flatMap((w) => (ctx.measureText(w).width > width ? Array.from(w) : [w]))) {
    if (line && ctx.measureText((line + piece).trimEnd()).width > width) {
      lines.push(line.trim());
      line = piece.trimStart();
    } else line += piece;
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}

export async function createResultPdf(name: string, results: DimensionResult[], plan: GrowthPlan): Promise<{ blob: Blob; filename: string }> {
  const family = getComputedStyle(document.body).fontFamily;
  // Not Promise.all: the size-matched fallback faces are local fonts that many devices lack
  await Promise.allSettled([500, 600, 700].map((w) => document.fonts.load(`${w} 24px ${family}`, "กขค ABC 123")));

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas is not available");

  const font = (size: number, weight = 500) => { ctx.font = `${weight} ${size}px ${family}`; };
  const write = (text: string, x: number, y: number, o: { size: number; weight?: number; color?: string; align?: CanvasTextAlign; width?: number; leading?: number }) => {
    font(o.size, o.weight);
    ctx.fillStyle = o.color ?? INK;
    ctx.textAlign = o.align ?? "left";
    const leading = o.leading ?? o.size * 1.6;
    const lines = o.width ? wrap(ctx, text, o.width) : [text];
    lines.forEach((line, i) => ctx.fillText(line, x, y + i * leading));
    return y + lines.length * leading;
  };
  const box = (x: number, y: number, w: number, h: number, fill: string, stroke?: string) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 24);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 3; ctx.stroke(); }
  };

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, W, H);

  // Header
  ctx.fillStyle = GREEN;
  ctx.fillRect(0, 0, W, 16);
  write("Mindflow", M, 84, { size: 30, weight: 700, color: GREEN });
  write(new Date().toLocaleDateString("th-TH", { dateStyle: "long" }), W - M, 84, { size: 24, color: SOFT, align: "right" });
  font(46, 700);
  const title = wrap(ctx, `ผลการเรียนรู้ของ ${name}`, W - M * 2)[0];
  write(title, M, 150, { size: 46, weight: 700 });

  // Radar
  const cx = M + 250, cy = 400, r = 165;
  const shape = (shares: number[]) => {
    ctx.beginPath();
    shares.forEach((s, i) => { const [x, y] = radarPoint(i, shares.length, s, cx, cy, r); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
    ctx.closePath();
  };
  ctx.lineWidth = 2;
  ctx.strokeStyle = LINE;
  for (let level = 1; level <= MAX_SCORE; level++) { shape(DIMENSIONS.map(() => level / MAX_SCORE)); ctx.stroke(); }
  DIMENSIONS.forEach((_, i) => { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(...radarPoint(i, DIMENSIONS.length, 1, cx, cy, r)); ctx.stroke(); });
  const plot = (tallies: (Tally | null)[], color: string, dash: number[]) => {
    if (tallies.some((t) => t === null)) return;
    const shares = tallies.map((t) => (t as Tally).average / MAX_SCORE);
    shape(shares);
    ctx.globalAlpha = 0.16; ctx.fillStyle = color; ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.setLineDash(dash); ctx.stroke(); ctx.setLineDash([]);
    shares.forEach((s, i) => {
      ctx.beginPath(); ctx.arc(...radarPoint(i, shares.length, s, cx, cy, r), 8, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 3; ctx.stroke();
    });
  };
  plot(results.map((x) => x.self), SELF_COLOR, []);
  plot(results.map((x) => x.peer), PEER_COLOR, [12, 8]);
  write(DIMENSIONS[0].short, cx, cy - r - 18, { size: 24, weight: 600, align: "center" });
  write(DIMENSIONS[1].short, cx + 150, cy + r * 0.5 + 44, { size: 24, weight: 600, align: "center" });
  write(DIMENSIONS[2].short, cx - 150, cy + r * 0.5 + 44, { size: 24, weight: 600, align: "center" });

  // Scores
  const tx = M + 560;
  let y = 262;
  results.forEach((res) => {
    y = write(dimensionOf(res.dimension).label, tx, y, { size: 25, weight: 600, width: W - M - tx, leading: 36 });
    ([["ตนเอง", res.self, SELF_COLOR], ["เพื่อน (เฉลี่ย)", res.peer, PEER_COLOR]] as const).forEach(([who, t, color]) => {
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(tx + 9, y - 8, 9, 0, Math.PI * 2); ctx.fill();
      write(who, tx + 30, y, { size: 23, color: SOFT });
      write(formatAverage(t), tx + 250, y, { size: 25, weight: 700, align: "right" });
      write(t ? `รวม ${t.total} จาก ${t.count} ใบ` : "ไม่มีคะแนน", tx + 280, y, { size: 22, color: SOFT });
      y += 36;
    });
    y += 18;
  });

  // Johari Window
  y = Math.max(y, 560) + 50;
  write("Johari Window", M, y, { size: 32, weight: 700 });
  y += 26;
  const gap = 18, cw = (W - M * 2 - gap) / 2, ch = 196;
  JOHARI_AREAS.forEach((area, i) => {
    const x = M + (i % 2) * (cw + gap), top = y + Math.floor(i / 2) * (ch + gap);
    const inside = results.filter((res) => res.area === area.id);
    const look = AREA_LOOK[area.id];
    box(x, top, cw, ch, look.bg, inside.length > 0 ? look.color : undefined);
    write(`${area.title} (${area.english})`, x + 28, top + 46, { size: 26, weight: 700, color: look.color });
    write(area.meaning, x + 28, top + 82, { size: 21, color: SOFT });
    inside.forEach((res, n) => write(`•  ${dimensionOf(res.dimension).short}`, x + 28, top + 118 + n * 31, { size: 23, weight: 600 }));
  });
  y += ch * 2 + gap + 62;

  // What it means
  write("สิ่งที่ค้นพบ", M, y, { size: 32, weight: 700 });
  y += 48;
  const insight = buildInsight(results);
  (insight ? insightLines(insight) : [{ title: "ยังไม่มีคะแนนให้สรุป", text: "" }]).forEach((line) => {
    write(line.title, M, y, { size: 23, weight: 700, color: GREEN });
    y = write(line.text, M + 330, y, { size: 23, width: W - M * 2 - 330, leading: 35 }) + 8;
  });

  const focusArea = results.find((res) => res.dimension === plan.focus)?.area;
  const steps = [
    ["สิ่งที่อยากพัฒนาต่อ", dimensionOf(plan.focus).label],
    ...(focusArea ? [["คำแนะนำ", areaText(focusArea).advice]] : []),
    ["เป้าหมายเล็ก ๆ", plan.goal || "ยังไม่ได้ตั้งเป้าหมาย"],
  ];
  y += 34;
  write("ก้าวต่อไป", M, y, { size: 32, weight: 700 });
  y += 48;
  steps.forEach(([label, text]) => {
    write(label, M, y, { size: 23, weight: 700, color: GREEN });
    y = write(text, M + 330, y, { size: 23, width: W - M * 2 - 330, leading: 35 }) + 8;
  });

  write(DISCLAIMER, W / 2, H - 56, { size: 19, color: SOFT, align: "center" });

  return { blob: await canvasToPdf(canvas), filename: `mindflow-${name.replace(/[\\/:*?"<>|\s]+/g, "-")}.pdf` };
}
