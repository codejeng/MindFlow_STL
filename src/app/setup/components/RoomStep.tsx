"use client";

import { Box, IconButton, Typography } from "@mui/material";
import { motion } from "framer-motion";
import DoorFrontRoundedIcon from "@mui/icons-material/DoorFrontRounded";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import {
  SetupShell, StepHeader, ActionButton, FieldLabel, cardSx, fieldSx,
  PRIMARY, HEADING, MUTED, BORDER,
} from "./SetupUI";

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 5;

interface RoomStepProps {
  playerCount: number;
  onPlayerCountChange: (count: number) => void;
  onBack: () => void;
  onCreate: () => void;
}

const stepperBtn = {
  width: 48, height: 48,
  backgroundColor: `${PRIMARY}14`,
  color: PRIMARY,
  "&:hover": { backgroundColor: `${PRIMARY}24` },
  "&.Mui-disabled": { backgroundColor: "#F2ECE2", color: "#CDBFAB" },
};

export default function RoomStep({
  playerCount, onPlayerCountChange, onBack, onCreate,
}: RoomStepProps) {
  return (
    <SetupShell
      onBack={onBack}
      action={<ActionButton onClick={onCreate}>สร้างห้องเกม</ActionButton>}
    >
      <StepHeader label="2. Create Room" icon={<DoorFrontRoundedIcon />} title="สร้างห้องเกม" />

      <Box component={motion.div} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 }} sx={cardSx}>
        <FieldLabel hint={`${MIN_PLAYERS}-${MAX_PLAYERS} คน`}>จำนวนผู้เล่น</FieldLabel>
        <Box sx={{
          ...fieldSx, px: 1, py: 1,
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <IconButton
            aria-label="ลดจำนวนผู้เล่น"
            disabled={playerCount <= MIN_PLAYERS}
            onClick={() => onPlayerCountChange(playerCount - 1)}
            sx={stepperBtn}
          >
            <RemoveRoundedIcon />
          </IconButton>
          <Typography
            key={playerCount}
            component={motion.span}
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            aria-live="polite"
            sx={{ fontWeight: 900, fontSize: "1.9rem", color: HEADING, minWidth: 48, textAlign: "center" }}
          >
            {playerCount}
          </Typography>
          <IconButton
            aria-label="เพิ่มจำนวนผู้เล่น"
            disabled={playerCount >= MAX_PLAYERS}
            onClick={() => onPlayerCountChange(playerCount + 1)}
            sx={stepperBtn}
          >
            <AddRoundedIcon />
          </IconButton>
        </Box>

        <Box sx={{ mt: 2.5, pt: 2, borderTop: `1px solid ${BORDER}`, textAlign: "center" }}>
          <Typography sx={{ color: MUTED, fontSize: "0.85rem", lineHeight: 1.6 }}>
            ระบบจะสร้างประตูทั้งหมด{" "}
            <Box component="span" sx={{ color: PRIMARY, fontWeight: 800 }}>{playerCount * 2} บาน</Box>
            <br />
            (ประตูจริง {playerCount} บาน และประตูหลอก {playerCount} บาน)
          </Typography>
        </Box>
      </Box>
    </SetupShell>
  );
}
