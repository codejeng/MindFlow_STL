"use client";

import { Box, Typography } from "@mui/material";
import type { Player } from "@/context/GameContext";
import type { AbilityRecord } from "@/data/finalPhase";
import { PRIMARY, HEADING, TEXT, MUTED, GOLD_TEXT } from "@/components/common/GameUI";

const OUTCOME = { pending: "รอผล", helped: "ออกได้แล้ว", stayed: "ยังไม่ออก" } as const;

interface AbilityHistoryProps { records: AbilityRecord[]; players: Player[]; showMaster?: boolean }

export default function AbilityHistory({ records, players, showMaster = false }: AbilityHistoryProps) {
  const nameOf = (id: string) => players.find((p) => p.id === id)?.name ?? "";
  return (
    <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexDirection: "column", gap: 1 }}>
      {records.map((r, i) => (
        <Box component="li" key={i} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ color: HEADING, fontWeight: 700, fontSize: "0.88rem", lineHeight: 1.45 }}>
              {showMaster && `${nameOf(r.playerId)} ใช้ `}{r.ability === "path" ? "Path Control" : "Card Control"} ช่วย {nameOf(r.targetId)}
            </Typography>
            <Typography sx={{ color: r.outcome === "helped" ? PRIMARY : TEXT, fontWeight: 600, fontSize: "0.78rem", lineHeight: 1.45 }}>
              รอบ {r.round} · {OUTCOME[r.outcome]}
            </Typography>
          </Box>
          <Typography sx={{ color: r.points ? GOLD_TEXT : MUTED, fontWeight: 800, fontSize: "0.88rem", whiteSpace: "nowrap" }}>
            {r.outcome === "pending" ? "" : r.points ? `+${r.points}` : "นับรวมแล้ว"}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}
