"use client";

import { Box, Typography } from "@mui/material";
import { motion } from "framer-motion";
import ActionButton from "@/components/common/ActionButton";
import { DoorArt } from "@/components/common/StoryArt";
import type { Player } from "@/context/GameContext";
import { Screen, cardSx, PRIMARY, HEADING, TEXT } from "./PlayUI";

interface PuzzleResultScreenProps {
  player: Player;
  correct: boolean;
  everyoneOut: boolean;
  onNext: () => void;
}

const RAYS = Array.from({ length: 12 }, (_, i) => i * 30);

export default function PuzzleResultScreen({ player, correct, everyoneOut, onNext }: PuzzleResultScreenProps) {
  return (
    <Screen>
      <Box sx={{ position: "relative", height: 320, mt: 2, opacity: correct ? 1 : 0.75, filter: correct ? "none" : "saturate(0.45)" }}>
        {correct && (
          <Box
            component={motion.svg} viewBox="-200 -200 400 400" aria-hidden
            animate={{ rotate: 360 }} transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
            sx={{ position: "absolute", width: 420, height: 420, left: "50%", top: -50, ml: "-210px" }}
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
          {correct ? "ทายสำเร็จ!" : "ยังไม่ถูกต้อง"}
        </Typography>
        <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "1rem", lineHeight: 1.65, mt: 0.5 }}>
          {correct
            ? <>{player.name} เลือกประตูได้ถูกต้องครบทุกคน!</>
            : <>มีประตูอย่างน้อยหนึ่งบานที่ยังไม่ตรง<br />ลองฟังเรื่องราวของเพื่อนเพิ่ม<br />แล้วกลับมาทายใหม่ที่ Mission Gate ครั้งหน้า</>}
        </Typography>
      </Box>

      <ActionButton tone={correct ? "gold" : "primary"} onClick={onNext}>
        {!correct ? "กลับไปเล่นต่อ" : everyoneOut ? "ทุกคนออกจากเขาวงกตแล้ว! ไปต่อ" : <>ออกจากเขาวงกต<br />และเป็น Game Master!</>}
      </ActionButton>
    </Screen>
  );
}
