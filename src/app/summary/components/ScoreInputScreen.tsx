"use client";

import { useState } from "react";
import { Box, ButtonBase, Typography } from "@mui/material";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import ChatBubbleRoundedIcon from "@mui/icons-material/ChatBubbleRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import FavoriteRoundedIcon from "@mui/icons-material/FavoriteRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import ActionButton from "@/components/common/ActionButton";
import { Screen, ScreenHeader, PlayerAvatar, cardSx, PRIMARY, ACCENT, HEADING, TEXT, MUTED } from "@/components/common/GameUI";
import { useGame, type Player } from "@/context/GameContext";
import { CARD_SCORES, DIMENSIONS, emptyScores, findSheet, tally, targetsFor, type DimensionId, type Scores } from "@/data/reflection";

const DIMENSION_LOOK = {
  communication: { icon: ChatBubbleRoundedIcon, color: "#C9771F", bg: "#FFF3E0" },
  selfAwareness: { icon: FavoriteRoundedIcon, color: "#C4566F", bg: "#FDECEF" },
  socialInsight: { icon: GroupsRoundedIcon, color: "#2F8A66", bg: "#E6F5EC" },
} satisfies Record<DimensionId, unknown>;

export type Drafts = Record<string, Scores>;

interface ScoreInputScreenProps {
  evaluator: Player;
  players: Player[];
  drafts: Drafts;               // unsaved scores per friend, kept by the page so leaving this screen never loses them
  onDraftsChange: (drafts: Drafts) => void;
  onBack: () => void;
  onDone: () => void;
}

export default function ScoreInputScreen({ evaluator, players, drafts, onDraftsChange, onBack, onDone }: ScoreInputScreenProps) {
  const { scoreSheets, saveScoreSheet } = useGame();
  const targets = targetsFor(players, evaluator.id);
  const saved = (id: string) => findSheet(scoreSheets, evaluator.id, id)?.scores;

  const [targetId, setTargetId] = useState((targets.find((t) => !saved(t.id)) ?? targets[0]).id);
  const [confirmGaps, setConfirmGaps] = useState(false);

  const target = targets.find((t) => t.id === targetId) as Player;
  const isSelf = target.id === evaluator.id;
  const scores = drafts[targetId] ?? saved(targetId) ?? emptyScores();
  const missing = DIMENSIONS.filter((d) => scores[d.id].length === 0);

  const select = (id: string) => { setTargetId(id); setConfirmGaps(false); window.scrollTo({ top: 0, behavior: "smooth" }); };

  const change = (id: DimensionId, entries: number[]) => {
    onDraftsChange({ ...drafts, [targetId]: { ...scores, [id]: entries } });
    setConfirmGaps(false);
  };

  const save = () => {
    if (missing.length > 0 && !confirmGaps) { setConfirmGaps(true); return; }
    saveScoreSheet({ evaluatorId: evaluator.id, targetId, scores });
    const left = { ...drafts };
    delete left[targetId];
    onDraftsChange(left);
    const next = targets.find((t) => t.id !== targetId && (left[t.id] || !saved(t.id)));
    if (next) select(next.id);
    else onDone();
  };

  return (
    <Screen>
      <ScreenHeader onBack={onBack} title={isSelf ? "กรอกคะแนนของตนเอง" : "กรอกคะแนนให้เพื่อน"} subtitle={`ใบประเมินของ ${evaluator.name}`} />

      <Typography id="target-label" sx={{ color: HEADING, fontWeight: 800, fontSize: "0.95rem", mb: 1 }}>เลือกผู้เล่นที่ประเมิน</Typography>
      <Box role="radiogroup" aria-labelledby="target-label" sx={{ display: "grid", gridTemplateColumns: `repeat(${targets.length}, 1fr)`, gap: 0.75, mb: 2 }}>
        {targets.map((t) => {
          const selected = t.id === targetId;
          return (
            <ButtonBase
              key={t.id} role="radio" aria-checked={selected} aria-label={`${t.name}${saved(t.id) ? " บันทึกแล้ว" : ""}`} onClick={() => select(t.id)}
              sx={{
                position: "relative", flexDirection: "column", minWidth: 0, px: 0.5, py: 1, borderRadius: "18px",
                backgroundColor: selected ? "#FFFFFF" : "rgba(255,255,255,0.6)", border: `2px solid ${selected ? PRIMARY : "rgba(180,155,120,0.22)"}`,
                "&:focus-visible": { outline: `3px solid ${PRIMARY}66` },
              }}
            >
              <PlayerAvatar player={t} size={40} />
              <Typography noWrap sx={{ width: "100%", color: HEADING, fontWeight: 700, fontSize: "0.78rem", mt: 0.5 }}>{t.id === evaluator.id ? "ตัวเอง" : t.name}</Typography>
              {saved(t.id) && <CheckCircleRoundedIcon sx={{ position: "absolute", top: 4, right: 4, color: PRIMARY, fontSize: "1.1rem", backgroundColor: "#FFFFFF", borderRadius: "50%" }} />}
            </ButtonBase>
          );
        })}
      </Box>

      <Box sx={{ ...cardSx, p: 2, mb: 2.5 }}>
        <Typography noWrap sx={{ color: HEADING, fontWeight: 800, fontSize: "1.05rem" }}>{isSelf ? "คะแนนของตัวเอง" : `คะแนนของ ${target.name}`}</Typography>
        <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.86rem", lineHeight: 1.55, mb: 1.5 }}>การ์ด 1 ใบ กด 1 ครั้ง ตามคะแนนในใบประเมิน</Typography>

        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}>
          {DIMENSIONS.map((d) => {
            const { icon: Icon, color, bg } = DIMENSION_LOOK[d.id];
            const entries = scores[d.id];
            const sum = tally(entries);
            return (
              <Box key={d.id} role="group" aria-label={d.label} sx={{ p: 1.5, borderRadius: "20px", backgroundColor: bg }}>
                <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
                  <Icon sx={{ color, fontSize: "1.35rem", mt: "1px" }} />
                  <Typography sx={{ flex: 1, color: HEADING, fontWeight: 800, fontSize: "0.94rem", lineHeight: 1.45 }}>{d.label}</Typography>
                  <Typography aria-live="polite" sx={{ color: sum ? HEADING : MUTED, fontWeight: 700, fontSize: "0.8rem", whiteSpace: "nowrap", lineHeight: 1.7 }}>
                    {sum ? `รวม ${sum.total} · ${sum.count} ใบ` : "ยังไม่มี"}
                  </Typography>
                </Box>

                {entries.length > 0 && (
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75, mt: 1 }}>
                    {entries.map((score, i) => (
                      <ButtonBase
                        key={i} aria-label={`ลบคะแนนใบที่ ${i + 1} (+${score}) ${d.short}`}
                        onClick={() => change(d.id, entries.filter((_, j) => j !== i))}
                        sx={{ pl: 1.25, pr: 0.75, height: 34, gap: 0.4, borderRadius: "12px", backgroundColor: "#FFFFFF", color: HEADING, fontWeight: 800, fontSize: "0.95rem", fontFamily: "inherit" }}
                      >
                        +{score}<CloseRoundedIcon sx={{ fontSize: "0.95rem", color: MUTED }} />
                      </ButtonBase>
                    ))}
                  </Box>
                )}

                <Box sx={{ display: "grid", gridTemplateColumns: `repeat(${CARD_SCORES.length}, 1fr)`, gap: 0.75, mt: 1 }}>
                  {CARD_SCORES.map((score) => (
                    <ButtonBase
                      key={score} aria-label={`เพิ่ม +${score} ${d.short}`} onClick={() => change(d.id, [...entries, score])}
                      sx={{
                        height: 46, borderRadius: "14px", border: `2px solid ${color}55`, color: HEADING, fontWeight: 900, fontSize: "1.1rem", fontFamily: "inherit",
                        transition: "transform 0.1s", "&:active": { transform: "scale(0.95)", backgroundColor: "#FFFFFF" },
                        "&:focus-visible": { outline: `3px solid ${color}66` },
                      }}
                    >
                      +{score}
                    </ButtonBase>
                  ))}
                </Box>
              </Box>
            );
          })}
        </Box>
      </Box>

      {confirmGaps && (
        <Typography role="alert" sx={{ mb: 1.5, px: 2, py: 1.25, borderRadius: "18px", backgroundColor: `${ACCENT}14`, color: "#A8512A", fontWeight: 700, fontSize: "0.9rem", lineHeight: 1.6, textAlign: "center" }}>
          ยังไม่มีคะแนน: {missing.map((d) => d.short).join(", ")}<br />ถ้าในใบประเมินเว้นว่างไว้ กดบันทึกอีกครั้งได้เลย
        </Typography>
      )}
      <ActionButton tone="gold" onClick={save}>{confirmGaps ? "บันทึกโดยเว้นว่าง" : "บันทึก"}</ActionButton>
    </Screen>
  );
}
