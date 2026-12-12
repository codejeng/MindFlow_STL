"use client";

import { Box, Typography } from "@mui/material";
import { motion } from "framer-motion";
import PassPhoneIllustration from "@/components/common/PassPhoneIllustration";
import { SetupShell, StepHeader, ActionButton, cardSx, PRIMARY, HEADING, TEXT } from "./SetupUI";

interface HandoffStepProps {
  nextIndex: number; // 0-based index of the player about to register
  onContinue: () => void;
}

export default function HandoffStep({ nextIndex, onContinue }: HandoffStepProps) {
  return (
    <SetupShell action={<ActionButton onClick={onContinue}>เริ่มลงทะเบียนคนถัดไป</ActionButton>}>
      <StepHeader label="3. Pass the Phone" title="ลงทะเบียนผู้เล่นคนถัดไป" />

      <Box
        component={motion.div}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        sx={{ ...cardSx, textAlign: "center", py: 4 }}
      >
        <PassPhoneIllustration />
        <Typography sx={{ color: HEADING, fontWeight: 800, fontSize: "1.15rem", mt: 3, lineHeight: 1.6 }}>
          ส่งต่อมือถือให้
        </Typography>
        <Typography sx={{ color: PRIMARY, fontWeight: 900, fontSize: "1.5rem", lineHeight: 1.4 }}>
          ผู้เล่นคนที่ {nextIndex + 1}
        </Typography>
        <Typography sx={{ color: TEXT, fontSize: "0.95rem", mt: 0.5 }}>
          เพื่อทำการลงทะเบียน
        </Typography>
      </Box>
    </SetupShell>
  );
}
