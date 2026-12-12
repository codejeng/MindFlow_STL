"use client";

import type { ReactNode } from "react";
import { Box, Button, Typography } from "@mui/material";
import { motion } from "framer-motion";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import EmojiEventsRoundedIcon from "@mui/icons-material/EmojiEventsRounded";
import HourglassBottomRoundedIcon from "@mui/icons-material/HourglassBottomRounded";
import SpaRoundedIcon from "@mui/icons-material/SpaRounded";
import ActionButton from "@/components/common/ActionButton";
import { FriendsArt, JourneyArt } from "@/components/common/StoryArt";
import { isGameMaster, useGame, type Player } from "@/context/GameContext";
import { supportPoints } from "@/data/finalPhase";
import { rankScores } from "@/data/ranking";
import { Screen, PlayerAvatar, CrownIcon, cardSx, PRIMARY, ACCENT, GOLD, GOLD_TEXT, HEADING, TEXT, MUTED } from "@/components/common/GameUI";
import { Split } from "@/components/common/GameFrame";

interface ResultScreenProps {
  players: Player[];
  onEditCoins: () => void;
  onNext: () => void;
}

export default function ResultScreen({ players, onEditCoins, onNext }: ResultScreenProps) {
  return (
    <Screen>
      {players.every(isGameMaster)
        ? <Success players={players} onEditCoins={onEditCoins} />
        : <Incomplete players={players} />}

      {/* Both endings lead to the same reflection */}
      <ActionButton onClick={onNext} startIcon={<SpaRoundedIcon />} endIcon={<ChevronRightRoundedIcon />} sx={{ mt: 2.5 }}>
        <Box>
          Continue to Reflection
          <Box component="span" sx={{ display: "block", fontSize: "0.8rem", fontWeight: 600 }}>เข้าสู่การสะท้อนตัวตนและสรุปการเรียนรู้</Box>
        </Box>
      </ActionButton>
    </Screen>
  );
}

function ResultHeader({ icon, title, subtitle }: { icon: ReactNode; title: ReactNode; subtitle: string }) {
  return (
    <Box sx={{ textAlign: "center", mt: 1 }}>
      <Box sx={{ lineHeight: 0, "& svg": { fontSize: "3.2rem" } }}>{icon}</Box>
      <Typography sx={{ color: HEADING, fontWeight: 900, fontSize: "1.35rem", lineHeight: 1.35 }}>{title}</Typography>
      <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.95rem" }}>{subtitle}</Typography>
    </Box>
  );
}

// ─── 3A: everyone is out ─────────────────────────────────────────────────────

function Success({ players, onEditCoins }: { players: Player[]; onEditCoins: () => void }) {
  const { abilityHistory, finalCoins } = useGame();
  const ranking = rankScores(players.map((p) => ({ id: p.id, coins: finalCoins[p.id] ?? 0, support: supportPoints(abilityHistory, p.id) })));
  const playerOf = (id: string) => players.find((p) => p.id === id) as Player;
  const winners = ranking.filter((r) => r.rank === 1).map((r) => playerOf(r.id).name);

  return (
    <Split left={<>
      <ResultHeader
        icon={<EmojiEventsRoundedIcon sx={{ color: GOLD }} />}
        title={<>SUCCESS<br />Escape Together</>} subtitle="ภารกิจสำเร็จ! ทุกคนออกจากเขาวงกตได้แล้ว"
      />
      <Box sx={{ height: 230, mt: 1 }}><FriendsArt characterIds={players.map((p) => p.characterId)} /></Box>
    </>} right={

      <Box sx={{ ...cardSx, position: "relative", textAlign: "center", mt: 1.5 }}>
        <Typography component="h1" sx={{ color: "#A4433F", fontWeight: 900, fontSize: "1.6rem", lineHeight: 1.3 }}>We Made It Together!</Typography>
        <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.95rem", lineHeight: 1.65, mt: 0.5 }}>
          ทุกคนสามารถออกจากเขาวงกตได้สำเร็จ!<br />ถึงเวลาประกาศผู้ชนะของ Mindflow
        </Typography>

        {/* Winner */}
        <Box
          component={motion.div} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 160, damping: 13, delay: 0.35 }}
          role="status"
          sx={{ mt: 2, py: 1.75, px: 2, borderRadius: "22px", background: "linear-gradient(135deg, #FDF0C4, #F8DC86)" }}
        >
          <CrownIcon sx={{ color: "#C98F1E", fontSize: "2.4rem", display: "block", mx: "auto" }} />
          <Typography sx={{ color: GOLD_TEXT, fontWeight: 700, fontSize: "0.9rem" }}>Winner of Mindflow</Typography>
          <Typography sx={{ color: HEADING, fontWeight: 900, fontSize: "1.45rem", lineHeight: 1.35, wordBreak: "break-word" }}>{winners.join(", ")}</Typography>
          {winners.length > 1 && <Typography sx={{ color: GOLD_TEXT, fontWeight: 700, fontSize: "0.9rem" }}>คะแนนสูงสุดเท่ากัน เป็นผู้ชนะร่วมกัน</Typography>}
        </Box>

        <Typography component="h2" sx={{ color: HEADING, fontWeight: 800, fontSize: "1rem", textAlign: "left", mt: 2.5, mb: 1 }}>สรุปคะแนนรายบุคคล</Typography>
        <Box component="ol" sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexDirection: "column", gap: 0.75, textAlign: "left" }}>
          {ranking.map((r) => {
            const p = playerOf(r.id);
            const first = r.rank === 1;
            return (
              <Box component="li" key={r.id} sx={{
                display: "flex", alignItems: "center", gap: 1.1, px: 1.25, py: 0.9, borderRadius: "18px",
                backgroundColor: first ? "#FFF5DA" : "#FDFAF5", border: `1.5px solid ${first ? "#EBC766" : "transparent"}`,
              }}>
                <Typography aria-label={`อันดับ ${r.rank}`} sx={{
                  width: 28, height: 28, flexShrink: 0, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                  fontWeight: 900, fontSize: "0.88rem", color: first ? GOLD_TEXT : TEXT, backgroundColor: first ? GOLD : "#E9E1D3",
                }}>{r.rank}</Typography>
                <PlayerAvatar player={p} size={38} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography noWrap sx={{ color: HEADING, fontWeight: 800, fontSize: "0.98rem", lineHeight: 1.35 }}>{p.name}</Typography>
                  <Typography noWrap sx={{ color: TEXT, fontWeight: 600, fontSize: "0.78rem", lineHeight: 1.35 }}>เหรียญ {r.coins} + ช่วยเหลือ {r.support}</Typography>
                </Box>
                <Typography sx={{ color: HEADING, fontWeight: 900, fontSize: "1.25rem" }}>{r.total}</Typography>
                {first && <CrownIcon sx={{ color: "#E0AE35", fontSize: "1.4rem" }} />}
              </Box>
            );
          })}
        </Box>
        <Button onClick={onEditCoins} sx={{ mt: 1, color: TEXT, fontWeight: 700, textTransform: "none", borderRadius: "12px" }}>แก้จำนวนเหรียญ</Button>
      </Box>
    } />
  );
}

// ─── 3B: someone is still inside ─────────────────────────────────────────────

function Incomplete({ players }: { players: Player[] }) {
  return (
    <Split left={<>
      <ResultHeader
        icon={<HourglassBottomRoundedIcon sx={{ color: "#C98F1E" }} />}
        title={<>INCOMPLETE<br />The Journey Continues</>} subtitle="ภารกิจยังไม่สำเร็จ"
      />
      <Box sx={{ height: 200, mt: 1 }}><JourneyArt /></Box>
    </>} right={

      <Box sx={{ ...cardSx, position: "relative", textAlign: "center", mt: 1.5 }}>
        <Typography component="h1" role="status" sx={{ color: HEADING, fontWeight: 900, fontSize: "1.45rem", lineHeight: 1.3 }}>Every Journey Takes Time.</Typography>
        <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.95rem", lineHeight: 1.7, mt: 0.75 }}>
          แม้การเดินทางครั้งนี้จะยังไม่สามารถพาทุกคนออกจากเขาวงกตได้ แต่ทุกเรื่องราว ทุกการรับฟัง และทุกความพยายาม ล้วนเป็นส่วนหนึ่งของการเรียนรู้
        </Typography>

        <Typography component="h2" sx={{ color: HEADING, fontWeight: 800, fontSize: "1rem", textAlign: "left", mt: 2.5, mb: 1 }}>สรุปสถานะผู้เล่น</Typography>
        <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexDirection: "column", gap: 0.75, textAlign: "left" }}>
          {players.map((p) => {
            const out = isGameMaster(p);
            return (
              <Box component="li" key={p.id} sx={{ display: "flex", alignItems: "center", gap: 1.1, px: 1.25, py: 0.9, borderRadius: "18px", backgroundColor: "#FDFAF5" }}>
                {out ? <CheckCircleRoundedIcon sx={{ color: PRIMARY }} /> : <CancelRoundedIcon sx={{ color: "#D98A7F" }} />}
                <PlayerAvatar player={p} size={36} />
                <Typography noWrap sx={{ flex: 1, minWidth: 0, color: HEADING, fontWeight: 800, fontSize: "0.98rem" }}>{p.name}</Typography>
                <Typography sx={{ color: out ? PRIMARY : MUTED, fontWeight: 700, fontSize: "0.82rem", whiteSpace: "nowrap" }}>
                  {out ? "ออกได้แล้ว" : "ยังอยู่ในเขาวงกต"}
                </Typography>
              </Box>
            );
          })}
        </Box>
        <Box sx={{ mt: 1.5, py: 1.25, px: 2, borderRadius: "18px", backgroundColor: `${ACCENT}12` }}>
          <Typography sx={{ color: "#A8512A", fontWeight: 800, fontSize: "0.98rem" }}>ไม่มีผู้ชนะในรอบนี้</Typography>
          <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.85rem" }}>ยังไม่บรรลุเป้าหมายร่วมกัน</Typography>
        </Box>
      </Box>
    } />
  );
}
