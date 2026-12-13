"use client";

import { Box, Typography } from "@mui/material";
import { motion } from "framer-motion";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import HourglassTopRoundedIcon from "@mui/icons-material/HourglassTopRounded";
import ActionButton from "@/components/common/ActionButton";
import { CastleArt } from "@/components/common/StoryArt";
import { FINAL_LAPS } from "@/data/finalPhase";
import { Screen, cardSx, HEADING, TEXT, ACCENT, GOLD_TEXT } from "@/components/common/GameUI";

/** Shown once, right after the first player leaves the maze. */
export default function FinalPhaseIntroScreen({ onNext }: { onNext: () => void }) {
  return (
    <Screen>
      <Box sx={{ height: 230, mt: 3 }}><CastleArt /></Box>

      <Box
        component={motion.div} initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 170, damping: 14, delay: 0.15 }}
        sx={{ ...cardSx, position: "relative", textAlign: "center", mt: 2, mb: 2.5 }}
      >
        <Typography sx={{ color: ACCENT, fontWeight: 800, fontSize: "1.05rem" }}>เข้าสู่ช่วงสุดท้าย</Typography>
        <Typography component="h1" sx={{ color: HEADING, fontWeight: 900, fontSize: "2rem", lineHeight: 1.25, mb: 1 }}>Final Phase</Typography>
        <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "1rem", lineHeight: 1.7 }}>
          มีผู้เล่นคนแรกออกจากเขาวงกตแล้ว!<br />
          ตอนนี้เป้าหมายของพวกเราคือ<br />
          <Box component="span" sx={{ color: HEADING, fontWeight: 800 }}>ช่วยกันพาทุกคนออกจากเขาวงกตให้สำเร็จ</Box>
        </Typography>
        <Box sx={{
          mt: 2, px: 2, py: 1.5, borderRadius: "20px", display: "flex", alignItems: "center", justifyContent: "center", gap: 1.5,
          backgroundColor: "#FFF8E4", border: "1.5px solid #F0D6A0", color: GOLD_TEXT,
        }}>
          <HourglassTopRoundedIcon sx={{ fontSize: "2rem", color: "#C98F1E" }} />
          <Typography sx={{ fontWeight: 800, fontSize: "0.98rem", lineHeight: 1.5, textAlign: "left" }}>
            ผู้เล่นที่ยังอยู่ในเขาวงกต<br />เดินได้อีก {FINAL_LAPS} รอบกระดาน
          </Typography>
        </Box>
        <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.88rem", lineHeight: 1.6, mt: 1.25 }}>
          นับรอบบนกระดานเอง เมื่อเดินครบแล้วให้กดจบเกม
        </Typography>
      </Box>

      <ActionButton tone="gold" onClick={onNext} endIcon={<ArrowForwardRoundedIcon />}>เริ่มช่วยเพื่อนกัน!</ActionButton>
    </Screen>
  );
}
