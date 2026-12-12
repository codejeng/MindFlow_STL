"use client";

import { Box, Typography } from "@mui/material";
import { motion } from "framer-motion";
import AssignmentRoundedIcon from "@mui/icons-material/AssignmentRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import ActionButton from "@/components/common/ActionButton";
import { Screen, ScreenHeader, PlayerAvatar, cardSx, PRIMARY, ACCENT, HEADING, TEXT } from "@/components/common/GameUI";
import type { Player } from "@/context/GameContext";

const STEPS = ["กรอกคะแนนของตนเอง", "กรอกคะแนนที่ให้เพื่อน", "ใส่คะแนนให้ครบตามจำนวนการ์ดที่ใช้"];

interface SheetIntroScreenProps { player: Player; position: number; total: number; onBack: () => void; onNext: () => void }

export default function SheetIntroScreen({ player, position, total, onBack, onNext }: SheetIntroScreenProps) {
  return (
    <Screen>
      <ScreenHeader onBack={onBack} title={<>บันทึกคะแนนจาก<br />ใบประเมิน</>} subtitle={`ใบที่ ${position} จาก ${total}`} />

      <Box sx={{ ...cardSx, textAlign: "center", mb: 2.5 }}>
        <Box
          component={motion.div} initial={{ rotate: -8, scale: 0.8 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: "spring", stiffness: 170, damping: 11 }}
          sx={{ width: 108, height: 108, mx: "auto", borderRadius: "50%", backgroundColor: `${ACCENT}1A`, display: "flex", alignItems: "center", justifyContent: "center" }}
        >
          <AssignmentRoundedIcon sx={{ color: ACCENT, fontSize: "4rem" }} />
        </Box>

        <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.95rem", mt: 1.75 }}>ส่งโทรศัพท์และใบประเมินให้</Typography>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 1.25, mt: 0.5 }}>
          <PlayerAvatar player={player} size={48} />
          <Typography sx={{ color: HEADING, fontWeight: 900, fontSize: "1.5rem", lineHeight: 1.3, wordBreak: "break-word" }}>{player.name}</Typography>
        </Box>

        <Box component="ul" sx={{ listStyle: "none", m: 0, mt: 2.25, p: 0, display: "flex", flexDirection: "column", gap: 1, textAlign: "left" }}>
          {STEPS.map((step) => (
            <Box component="li" key={step} sx={{ display: "flex", alignItems: "center", gap: 1.25, px: 1.75, py: 1.25, borderRadius: "18px", backgroundColor: "#FFF8E4" }}>
              <CheckCircleRoundedIcon sx={{ color: PRIMARY }} />
              <Typography sx={{ color: HEADING, fontWeight: 700, fontSize: "0.95rem" }}>{step}</Typography>
            </Box>
          ))}
        </Box>
      </Box>

      <ActionButton tone="accent" onClick={onNext} endIcon={<ChevronRightRoundedIcon />}>เริ่มกรอกข้อมูล</ActionButton>
    </Screen>
  );
}
