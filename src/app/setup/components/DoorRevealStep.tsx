"use client";

import { Box, Typography } from "@mui/material";
import { motion } from "framer-motion";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import VisibilityOffRoundedIcon from "@mui/icons-material/VisibilityOffRounded";
import IdentityDoor from "@/components/common/IdentityDoor";
import DoorDescription from "@/components/common/DoorDescription";
import type { DoorProfile } from "@/data/doorProfile";
import { SetupShell, StepHeader, ActionButton, cardSx, PRIMARY, ACCENT, HEADING, TEXT } from "./SetupUI";
import { Split } from "@/components/common/GameFrame";

interface DoorRevealStepProps {
  playerName: string;
  door: DoorProfile;
  isLast: boolean;
  onConfirm: () => void;
  onEdit: () => void;
}

const SPARKLES = [
  { top: "10%", left: "10%", size: 24, delay: 0 },
  { top: "20%", right: "9%", size: 18, delay: 0.6 },
  { top: "62%", left: "7%",  size: 16, delay: 1.1 },
  { top: "52%", right: "6%", size: 22, delay: 0.3 },
];

export default function DoorRevealStep({ playerName, door, isLast, onConfirm, onEdit }: DoorRevealStepProps) {
  return (
    <SetupShell
      onBack={onEdit}
      backLabel="แก้คำตอบ"
      action={
        <ActionButton onClick={onConfirm}>
          {isLast ? "บันทึกและไปต่อ" : "บันทึกและส่งต่อ"}
        </ActionButton>
      }
    >
      <StepHeader label="3. Identity Door" title="นี่คือประตูของคุณ!" />

      <Split left={
        <Box
        component={motion.div}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        sx={{ ...cardSx, position: "relative", overflow: "hidden", textAlign: "center", pt: 3 }}
      >
          {/* Soft glow behind the door */}
          <Box sx={{
          position: "absolute", top: 20, left: "50%", transform: "translateX(-50%)",
          width: 260, height: 260, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(242,201,76,0.28) 0%, rgba(242,201,76,0) 70%)",
          }} />
          {SPARKLES.map((s, i) => (
            <Box
            key={i}
            component={motion.div}
            animate={{ opacity: [0.3, 1, 0.3], scale: [0.85, 1.1, 0.85] }}
            transition={{ duration: 2.2, repeat: Infinity, delay: s.delay }}
            sx={{ position: "absolute", top: s.top, left: s.left, right: s.right }}
          >
              <AutoAwesomeRoundedIcon sx={{ fontSize: s.size, color: "#E8B93A" }} />
            </Box>
        ))}

          <Box
          component={motion.div}
          initial={{ opacity: 0, scale: 0.6, rotateY: 80 }}
          animate={{ opacity: 1, scale: 1, rotateY: 0 }}
          transition={{ type: "spring", stiffness: 120, damping: 14, delay: 0.15 }}
          sx={{ display: "flex", justifyContent: "center", position: "relative" }}
        >
            <IdentityDoor look={door} width={178} scene />
          </Box>

          {/* Owner tag */}
          <Box
          component={motion.div}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          sx={{
            display: "inline-block", mt: 2, px: 3, py: 1, borderRadius: "16px",
            backgroundColor: `${PRIMARY}12`, border: `1.5px solid ${PRIMARY}30`,
          }}
        >
            <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.85rem" }}>ประตูประจำตัวของ</Typography>
            <Typography sx={{ color: PRIMARY, fontWeight: 900, fontSize: "1.2rem", wordBreak: "break-word" }}>
              &ldquo;{playerName}&rdquo;
            </Typography>
          </Box>
        </Box>

      } right={<>
        <Box sx={{ ...cardSx, mt: 2 }}>
          <Typography component="h2" sx={{ color: HEADING, fontWeight: 800, fontSize: "1.05rem", mb: 1.25 }}>ความหมายของประตูคุณ</Typography>
          <DoorDescription profile={door} forOwner />
        </Box>
        <Box
        component={motion.div}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.65 }}
        sx={{
          mt: 2.5, p: 2, borderRadius: "20px",
          backgroundColor: `${ACCENT}0F`, border: `1px solid ${ACCENT}30`,
          display: "flex", alignItems: "center", gap: 1.5,
        }}
      >
          <VisibilityOffRoundedIcon sx={{ color: ACCENT, fontSize: 28, flexShrink: 0 }} />
          <Box>
            <Typography sx={{ color: HEADING, fontWeight: 800, fontSize: "0.95rem" }}>จดจำประตูนี้ไว้ให้ดี</Typography>
            <Typography sx={{ color: TEXT, fontSize: "0.85rem" }}>อย่าเปิดเผยให้เพื่อนเห็นนะ!</Typography>
          </Box>
        </Box>
      </>} />
    </SetupShell>
  );
}
