"use client";

import { useState, type ReactNode } from "react";
import { Box, ButtonBase, Typography } from "@mui/material";
import FactCheckRoundedIcon from "@mui/icons-material/FactCheckRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import ActionButton from "@/components/common/ActionButton";
import { useGame, type Player } from "@/context/GameContext";
import type { DoorGuess } from "@/data/doors";
import {
  DOORS_PER_ELIMINATION, HINT_COST, buildCountHint, buildEliminationHint, eliminationCount, sameGuess,
  type HintKind, type HintRecord,
} from "@/data/hints";
import { Screen, ScreenHeader, cardSx, PRIMARY, GOLD_TEXT, HEADING, TEXT, MUTED } from "@/components/common/GameUI";

interface HintScreenProps {
  player: Player;
  guess: DoorGuess;
  guessComplete: boolean;
  onBack: () => void;
}

export default function HintScreen({ player, guess, guessComplete, onBack }: HintScreenProps) {
  const { doors, hintHistory, addHint } = useGame();
  const [selected, setSelected] = useState<HintKind | null>(null);
  const [received, setReceived] = useState<HintRecord | null>(null);

  const removable = eliminationCount(player.id, doors, hintHistory);
  const alreadyChecked = hintHistory.some((h) => h.playerId === player.id && h.guess && sameGuess(h.guess, guess));

  const options: { kind: HintKind; icon: ReactNode; title: string; detail: string; blocked: string | null }[] = [
    {
      kind: "count", icon: <FactCheckRoundedIcon />,
      title: "บอกจำนวนที่ทายถูก",
      detail: "ไม่บอกว่าถูกที่คนไหน",
      blocked: !guessComplete ? "เลือกประตูให้ครบทุกคนก่อน" : alreadyChecked ? "ตรวจคำตอบชุดนี้ไปแล้ว" : null,
    },
    {
      kind: "eliminate", icon: <SearchRoundedIcon />,
      title: "ตัดประตูที่ไม่ใช่ออก",
      detail: `ตัดประตูหลอกออก ${removable || DOORS_PER_ELIMINATION} บาน`,
      blocked: removable === 0 ? "ตัดออกครบเท่าที่ตัดได้แล้ว" : null,
    },
  ];

  const confirm = () => {
    if (!selected) return;
    const hint = selected === "count"
      ? buildCountHint(player.id, doors, guess)
      : buildEliminationHint(player.id, doors, hintHistory);
    if (!hint) return;
    addHint(hint);
    setReceived(hint);
    setSelected(null);
  };

  return (
    <Screen>
      <ScreenHeader onBack={onBack} title="ขอคำใบ้" subtitle="(จ่ายเหรียญบนกระดาน)" />

      {received && (
        <Box role="status" sx={{ ...cardSx, mb: 2, backgroundColor: "#FFF8E4", borderColor: "#F0D6A0", textAlign: "center" }}>
          <Typography sx={{ color: HEADING, fontWeight: 900, fontSize: "1.25rem", lineHeight: 1.5 }}>{received.text}</Typography>
          <Typography sx={{ color: GOLD_TEXT, fontWeight: 700, fontSize: "0.9rem", mt: 0.5 }}>
            จ่าย {HINT_COST[received.kind]} เหรียญบนกระดานด้วยนะ
          </Typography>
        </Box>
      )}

      <Box role="radiogroup" aria-label="เลือกคำใบ้" sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}>
        {options.map((o) => {
          const enabled = o.blocked === null;
          const active = selected === o.kind;
          return (
            <ButtonBase
              key={o.kind} role="radio" aria-checked={active} disabled={!enabled}
              onClick={() => setSelected(o.kind)}
              sx={{
                ...cardSx, p: 2, borderRadius: "22px", gap: 1.5, textAlign: "left", justifyContent: "flex-start",
                border: `2px solid ${active ? PRIMARY : "rgba(180,155,120,0.18)"}`,
                backgroundColor: enabled ? "#FFFFFF" : "#F6F1E8", boxShadow: enabled ? cardSx.boxShadow : "none",
              }}
            >
              <Box sx={{
                width: 46, height: 46, flexShrink: 0, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                backgroundColor: enabled ? "#FFF1CC" : "#EBE3D5", color: enabled ? "#B9801B" : MUTED, "& svg": { fontSize: 27 },
              }}>{o.icon}</Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ color: enabled ? HEADING : TEXT, fontWeight: 800, fontSize: "1rem" }}>{o.title}</Typography>
                <Typography sx={{ color: TEXT, fontWeight: 500, fontSize: "0.86rem", lineHeight: 1.5 }}>{o.blocked ?? o.detail}</Typography>
              </Box>
              <Typography sx={{
                px: 1.25, py: 0.5, borderRadius: "10px", fontWeight: 800, fontSize: "0.82rem", whiteSpace: "nowrap",
                backgroundColor: enabled ? "#F6D77E" : "#EBE3D5", color: enabled ? GOLD_TEXT : TEXT,
              }}>{HINT_COST[o.kind]} เหรียญ</Typography>
            </ButtonBase>
          );
        })}
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25, mt: 2.5 }}>
        <ActionButton tone="gold" disabled={!selected} onClick={confirm}>
          {selected ? `ยืนยันใช้ ${HINT_COST[selected]} เหรียญ` : "เลือกคำใบ้"}
        </ActionButton>
        <ActionButton onClick={onBack}>กลับไปทายประตู</ActionButton>
      </Box>
    </Screen>
  );
}
