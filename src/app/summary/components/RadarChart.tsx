"use client";

import { Box, Typography } from "@mui/material";
import { motion } from "framer-motion";
import { HEADING, TEXT, MUTED } from "@/components/common/GameUI";
import { DIMENSIONS, MAX_SCORE, formatAverage, type DimensionResult, type Tally } from "@/data/reflection";
import { radarPoint } from "@/utils/radar";

export const SELF_COLOR = "#7F56BE";
export const PEER_COLOR = "#2AA493";

const CX = 160, CY = 138, R = 108;
const GRID = "#E6DCCB";

const corners = (share: (i: number) => number) =>
  DIMENSIONS.map((_, i) => radarPoint(i, DIMENSIONS.length, share(i), CX, CY, R));
const asPoints = (points: number[][]) => points.map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" ");

/** A missing score is not a zero, so a side is only drawn when all three dimensions have one. */
const isComplete = (tallies: (Tally | null)[]): tallies is Tally[] => tallies.every((t) => t !== null);

export default function RadarChart({ results }: { results: DimensionResult[] }) {
  const series = [
    { key: "self", color: SELF_COLOR, dash: undefined, tallies: results.map((r) => r.self) },
    { key: "peer", color: PEER_COLOR, dash: "6 4", tallies: results.map((r) => r.peer) },
  ];
  const summary = DIMENSIONS.map((d, i) => `${d.short}: ตนเอง ${formatAverage(results[i].self)} เพื่อน ${formatAverage(results[i].peer)}`).join(", ");

  return (
    <Box
      component="svg" viewBox="0 0 320 224" role="img" aria-label={`กราฟเทียบมุมมอง ${summary}`}
      sx={{ width: "100%", maxWidth: 420, display: "block", mx: "auto", "& text": { fontFamily: "inherit" } }}
    >
      {[1, 2, 3].map((level) => (
        <polygon key={level} points={asPoints(corners(() => level / MAX_SCORE))} fill={level === MAX_SCORE ? "#FFFDF9" : "none"} stroke={GRID} strokeWidth="1" />
      ))}
      {corners(() => 1).map(([x, y], i) => <line key={i} x1={CX} y1={CY} x2={x} y2={y} stroke={GRID} strokeWidth="1" />)}

      {series.map(({ key, color, dash, tallies }, s) => {
        if (!isComplete(tallies)) return null;
        const points = corners((i) => tallies[i].average / MAX_SCORE);
        return (
          <motion.g key={key} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, delay: 0.1 + s * 0.15 }} style={{ transformOrigin: `${CX}px ${CY}px` }}>
            <polygon points={asPoints(points)} fill={color} fillOpacity="0.16" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeDasharray={dash} />
            {points.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4.5" fill={color} stroke="#FFFFFF" strokeWidth="2" />)}
          </motion.g>
        );
      })}

      {[1, 2, 3].map((level) => {
        const [x, y] = radarPoint(0, DIMENSIONS.length, level / MAX_SCORE, CX, CY, R);
        return <text key={level} x={x + 9} y={y + (level === MAX_SCORE ? 12 : 4)} fontSize="9" fontWeight="600" fill={MUTED}>{level}</text>;
      })}
      <text x={CX} y="18" textAnchor="middle" fontSize="13" fontWeight="700" fill={HEADING}>{DIMENSIONS[0].short}</text>
      <text x="250" y="215" textAnchor="middle" fontSize="13" fontWeight="700" fill={HEADING}>{DIMENSIONS[1].short}</text>
      <text x="70" y="215" textAnchor="middle" fontSize="13" fontWeight="700" fill={HEADING}>{DIMENSIONS[2].short}</text>
    </Box>
  );
}

export function Legend() {
  return (
    <Box sx={{ display: "flex", justifyContent: "center", flexWrap: "wrap", columnGap: 2.5, rowGap: 0.5 }}>
      {[
        { color: SELF_COLOR, label: "มุมมองของตนเอง", style: "solid" },
        { color: PEER_COLOR, label: "มุมมองจากเพื่อน (เฉลี่ย)", style: "dashed" },
      ].map(({ color, label, style }) => (
        <Box key={label} sx={{ display: "flex", alignItems: "center", gap: 0.9 }}>
          <Box sx={{ width: 22, borderTop: `3px ${style} ${color}` }} />
          <Typography sx={{ color: TEXT, fontWeight: 700, fontSize: "0.84rem" }}>{label}</Typography>
        </Box>
      ))}
    </Box>
  );
}

/** The same numbers as the chart, in a form that can be read exactly. */
export function ScoreBars({ results }: { results: DimensionResult[] }) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      {results.map((r, i) => (
        <Box key={r.dimension}>
          <Typography sx={{ color: HEADING, fontWeight: 800, fontSize: "0.95rem", lineHeight: 1.4, mb: 0.75 }}>{DIMENSIONS[i].label}</Typography>
          <Bar name="ตนเอง" color={SELF_COLOR} value={r.self} />
          <Bar name="เพื่อน" color={PEER_COLOR} value={r.peer} />
        </Box>
      ))}
    </Box>
  );
}

function Bar({ name, color, value }: { name: string; color: string; value: Tally | null }) {
  return (
    <Box sx={{ display: "grid", gridTemplateColumns: "46px 1fr 30px 92px", alignItems: "center", gap: 1, minHeight: 24 }}>
      <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.82rem" }}>{name}</Typography>
      <Box sx={{ height: 10, borderRadius: "4px", backgroundColor: "#F3EDE1", overflow: "hidden" }}>
        {value && (
          <Box component={motion.div} initial={{ width: 0 }} animate={{ width: `${(value.average / MAX_SCORE) * 100}%` }} transition={{ duration: 0.6, ease: "easeOut" }}
            sx={{ height: "100%", borderRadius: "0 4px 4px 0", backgroundColor: color }} />
        )}
      </Box>
      <Typography sx={{ color: HEADING, fontWeight: 800, fontSize: "0.95rem", textAlign: "right" }}>{formatAverage(value)}</Typography>
      <Typography sx={{ color: MUTED, fontWeight: 600, fontSize: "0.76rem", whiteSpace: "nowrap" }}>
        {value ? `รวม ${value.total} · ${value.count} ใบ` : "ไม่มีคะแนน"}
      </Typography>
    </Box>
  );
}
