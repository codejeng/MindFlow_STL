"use client";

import { Box, Typography } from "@mui/material";
import LockRoundedIcon from "@mui/icons-material/LockRounded";
import ActionButton from "@/components/common/ActionButton";
import PassPhoneIllustration from "@/components/common/PassPhoneIllustration";
import { Screen, ScreenHeader, cardSx, PRIMARY, HEADING, TEXT } from "@/components/common/GameUI";
import type { Player } from "@/context/GameContext";

/** Keeps a result off the screen until its owner is holding the phone. */
export default function PrivateGateScreen({ player, onBack, onOpen }: { player: Player; onBack: () => void; onOpen: () => void }) {
  return (
    <Screen>
      <ScreenHeader onBack={onBack} title="ข้อมูลส่วนตัว" />
      <Box sx={{ ...cardSx, textAlign: "center", py: 4, mb: 2.5 }}>
        <PassPhoneIllustration />
        <Typography sx={{ color: HEADING, fontWeight: 800, fontSize: "1.1rem", mt: 3 }}>ส่งโทรศัพท์ให้</Typography>
        <Typography sx={{ color: PRIMARY, fontWeight: 900, fontSize: "1.6rem", lineHeight: 1.4, wordBreak: "break-word" }}>{player.name}</Typography>
        <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.94rem", lineHeight: 1.7, mt: 0.5 }}>เพื่อนคนอื่นหันหน้าจอออก<br />แล้วเจ้าของผลเป็นคนกดเปิด</Typography>
      </Box>
      <ActionButton onClick={onOpen} startIcon={<LockRoundedIcon />}>ฉันคือ {player.name} เปิดผลของฉัน</ActionButton>
    </Screen>
  );
}
