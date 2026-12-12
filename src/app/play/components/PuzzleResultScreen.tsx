"use client";

import { Box, Typography } from "@mui/material";
import { motion } from "framer-motion";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import ActionButton from "@/components/common/ActionButton";
import { DoorArt } from "@/components/common/StoryArt";
import type { Player } from "@/context/GameContext";
import { Screen, CrownIcon, cardSx, PRIMARY, GOLD, HEADING, TEXT } from "@/components/common/GameUI";

interface PuzzleResultScreenProps {
  player: Player;
  correct: boolean;
  onNext: () => void;
}

const RAYS = Array.from({ length: 12 }, (_, i) => i * 30);

export default function PuzzleResultScreen({ player, correct, onNext }: PuzzleResultScreenProps) {
  return (
    <Screen>
      <Box sx={{ position: "relative", height: correct ? 250 : 320, mt: correct ? 4 : 2, opacity: correct ? 1 : 0.75, filter: correct ? "none" : "saturate(0.45)" }}>
        {correct && (
          <Box
            component={motion.svg} viewBox="-200 -200 400 400" aria-hidden
            animate={{ rotate: 360 }} transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
            sx={{ position: "absolute", width: 340, height: 340, left: "50%", top: -45, ml: "-170px" }}
          >
            {RAYS.map((a) => <path key={a} d="M-7 -125 L0 -190 L7 -125 Z" fill="#F4CF63" opacity="0.75" transform={`rotate(${a})`} />)}
          </Box>
        )}
        <Box sx={{ position: "relative", height: "100%" }}><DoorArt /></Box>
      </Box>

      <Box
        component={motion.div} initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 170, damping: 14, delay: 0.15 }}
        sx={{ ...cardSx, position: "relative", textAlign: "center", mt: 2, mb: 2.5 }}
      >
        <Typography component="h1" role="status" sx={{ color: correct ? PRIMARY : HEADING, fontWeight: 900, fontSize: "1.8rem", lineHeight: 1.35 }}>
          {correct ? "ทายถูกต้อง!" : "ยังไม่ถูกต้อง"}
        </Typography>
        <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "1rem", lineHeight: 1.65, mt: 0.5 }}>
          {correct
            ? <>{player.name} ค้นพบประตูของตัวเอง<br />และประตูของเพื่อนครบทุกคนแล้ว</>
            : <>มีประตูอย่างน้อยหนึ่งบานที่ยังไม่ตรง<br />ลองฟังเรื่องราวของเพื่อนเพิ่ม<br />แล้วกลับมาทายใหม่ที่ Mission Gate ครั้งหน้า</>}
        </Typography>
        {correct && (
          <Box sx={{ mt: 2, py: 1.5, borderRadius: "20px", backgroundColor: "#FDE9E6" }}>
            <CrownIcon sx={{ color: GOLD, fontSize: "2.6rem", display: "block", mx: "auto" }} />
            <Typography sx={{ color: HEADING, fontWeight: 800, fontSize: "1rem", lineHeight: 1.4 }}>คุณได้เป็น</Typography>
            <Typography sx={{ color: "#A4433F", fontWeight: 900, fontSize: "1.45rem", lineHeight: 1.3 }}>Game Master!</Typography>
          </Box>
        )}
      </Box>

      <ActionButton tone={correct ? "gold" : "primary"} onClick={onNext} endIcon={correct ? <ArrowForwardRoundedIcon /> : undefined}>
        {correct ? "เข้าสู่บทบาท Game Master" : "กลับไปเล่นต่อ"}
      </ActionButton>
    </Screen>
  );
}
