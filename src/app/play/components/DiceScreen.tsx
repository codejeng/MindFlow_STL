"use client";

import { useState } from "react";
import { Box, Button, Typography } from "@mui/material";
import { MotionConfig, motion } from "framer-motion";
import CasinoRoundedIcon from "@mui/icons-material/CasinoRounded";
import ReplayRoundedIcon from "@mui/icons-material/ReplayRounded";
import ActionButton from "@/components/common/ActionButton";
import type { Player } from "@/context/GameContext";
import { Screen, ScreenHeader, PlayerAvatar, cardSx, ACCENT, HEADING, TEXT } from "@/components/common/GameUI";

const SIZE = 128;
const ROLL_SECONDS = 1.3;

// Where each face sits on the cube, and how to turn the cube so that face looks at you
const FACES: Record<number, { face: string; show: { x: number; y: number } }> = {
  1: { face: "",                show: { x: 0, y: 0 } },
  2: { face: "rotateX(90deg)",  show: { x: -90, y: 0 } },
  3: { face: "rotateY(90deg)",  show: { x: 0, y: -90 } },
  4: { face: "rotateY(-90deg)", show: { x: 0, y: 90 } },
  5: { face: "rotateX(-90deg)", show: { x: 90, y: 0 } },
  6: { face: "rotateY(180deg)", show: { x: 0, y: 180 } },
};

// Cells of a 3 x 3 grid, counted from the top left
const PIPS: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };

interface DiceScreenProps {
  player: Player;
  value: number | null;             // this turn's roll, kept across a refresh
  onRoll: (value: number) => void;
  onNext: () => void;               // moved on the board, pick the space
  onBack: () => void;
}

export default function DiceScreen({ player, value, onRoll, onNext, onBack }: DiceScreenProps) {
  const [rolling, setRolling] = useState(false);
  const [spins, setSpins] = useState(0);
  const { show } = FACES[value ?? 1];
  const settled = value !== null && !rolling;

  const roll = () => {
    if (rolling) return;
    setRolling(true);
    setSpins((n) => n + 1);
    onRoll(Math.floor(Math.random() * 6) + 1);
  };

  return (
    <Screen>
      <ScreenHeader onBack={rolling ? undefined : onBack} title="ทอยลูกเต๋า" />

      <Box sx={{ ...cardSx, textAlign: "center" }}>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 1 }}>
          <PlayerAvatar player={player} size={44} />
          <Typography noWrap sx={{ color: HEADING, fontWeight: 800, fontSize: "1.1rem" }}>ตาของ {player.name}</Typography>
        </Box>

        <MotionConfig reducedMotion="user">
          <Box
            component="button" type="button" onClick={roll} disabled={rolling || value !== null} aria-label="แตะลูกเต๋าเพื่อทอย"
            sx={{
              display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: 250, p: 0, border: 0, borderRadius: "22px",
              background: "radial-gradient(circle closest-side, #FFF1C9 0%, rgba(255,241,201,0) 100%)", perspective: "800px", cursor: value === null ? "pointer" : "default",
              "&:focus-visible": { outline: `3px solid ${ACCENT}88` },
            }}
          >
            <motion.div
              animate={rolling ? { y: [0, -56, 0, -20, 0] } : { y: 0 }}
              transition={{ duration: ROLL_SECONDS, times: [0, 0.35, 0.68, 0.84, 1], ease: "easeInOut" }}
              style={{ transformStyle: "preserve-3d" }}
            >
              <Box sx={{ transformStyle: "preserve-3d", transform: "rotateX(-16deg) rotateY(-20deg)" }}>
                <motion.div
                  initial={false}
                  animate={{ rotateX: show.x + spins * 720, rotateY: show.y + spins * 720 }}
                  transition={{ duration: ROLL_SECONDS, ease: [0.2, 0.7, 0.3, 1] }}
                  onAnimationComplete={() => setRolling(false)}
                  style={{ position: "relative", width: SIZE, height: SIZE, transformStyle: "preserve-3d" }}
                >
                  {Object.entries(FACES).map(([n, { face }]) => <Face key={n} pips={PIPS[Number(n)]} transform={`${face} translateZ(${SIZE / 2 - 1}px)`} />)}
                </motion.div>
              </Box>
            </motion.div>
          </Box>
        </MotionConfig>

        <Box aria-live="polite" sx={{ minHeight: 76, mb: 2 }}>
          {settled ? (
            <>
              <Typography sx={{ color: HEADING, fontWeight: 900, fontSize: "1.7rem", lineHeight: 1.4 }}>ได้ {value} แต้ม</Typography>
              <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.98rem" }}>เดินบนกระดาน {value} ช่อง</Typography>
            </>
          ) : (
            <Typography sx={{ color: TEXT, fontWeight: 700, fontSize: "1.05rem", pt: 2 }}>{rolling ? "กำลังทอย..." : "แตะลูกเต๋าหรือกดปุ่มเพื่อทอย"}</Typography>
          )}
        </Box>

        {settled ? (
          <>
            <ActionButton onClick={onNext}>เดินแล้ว เลือกช่องที่ตก</ActionButton>
            <Button onClick={roll} startIcon={<ReplayRoundedIcon />} sx={{ mt: 1, color: TEXT, fontWeight: 700, textTransform: "none", borderRadius: "14px", px: 2, py: 1 }}>
              ทอยใหม่
            </Button>
          </>
        ) : (
          <ActionButton onClick={roll} disabled={rolling} startIcon={<CasinoRoundedIcon />}>ทอยลูกเต๋า</ActionButton>
        )}
      </Box>
    </Screen>
  );
}

function Face({ pips, transform }: { pips: number[]; transform: string }) {
  return (
    <Box aria-hidden sx={{
      position: "absolute", inset: 0, transform, backfaceVisibility: "hidden", borderRadius: "24px", p: "17px",
      display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gridTemplateRows: "repeat(3, 1fr)", placeItems: "center",
      background: "linear-gradient(145deg, #FFFFFF 0%, #FFF3DA 100%)", border: "3px solid #EBCB85", boxShadow: "inset 0 0 16px rgba(190,140,50,0.2)",
    }}>
      {Array.from({ length: 9 }, (_, cell) => (
        <Box key={cell} sx={{
          width: 23, height: 23, borderRadius: "50%", visibility: pips.includes(cell) ? "visible" : "hidden",
          background: pips.length === 1 ? `radial-gradient(circle at 35% 30%, #EE9A72, ${ACCENT})` : "radial-gradient(circle at 35% 30%, #7FB08F, #3F6B4E)",
        }} />
      ))}
    </Box>
  );
}
