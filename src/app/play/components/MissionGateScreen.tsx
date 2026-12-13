"use client";

import { Box, Typography } from "@mui/material";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import ActionButton from "@/components/common/ActionButton";
import { MissionGateArt } from "@/components/common/StoryArt";
import type { Player } from "@/context/GameContext";
import { Screen, ScreenHeader, cardSx, HEADING, TEXT, GOLD_TEXT } from "@/components/common/GameUI";
import { Split } from "@/components/common/GameFrame";

const MISSION_SKIP_COST = 7; // Heart Coins, paid on the board

interface MissionGateScreenProps {
  player: Player;
  onBack: () => void;        // opened by mistake, the turn is not used
  onPassed: () => void;
  onNotYet: () => void;      // ends the turn
}

/** Missions are cards on the table, so the player says whether they are done. */
export default function MissionGateScreen({ player, onBack, onPassed, onNotYet }: MissionGateScreenProps) {
  const passed = player.missionGatePassed;

  return (
    <Screen>
      <ScreenHeader onBack={onBack} title="" />

      <Split left={<Box sx={{ height: 230, mt: -5 }}><MissionGateArt /></Box>} right={
        <Box sx={{ ...cardSx, position: "relative", mt: 1.5, textAlign: "center" }}>
          <Typography sx={{ color: HEADING, fontWeight: 900, fontSize: "1.3rem", lineHeight: 1.4 }}>
            {player.name} ตกที่ Mission Gate!
          </Typography>
          <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.98rem", mb: 2 }}>
            {passed ? "คุณผ่านภารกิจแล้ว ทายประตูได้เลย" : "คุณทำภารกิจบนการ์ดครบแล้วหรือไม่?"}
          </Typography>

          {!passed && (
            <Typography sx={{ px: 2, py: 1.25, mb: 2, borderRadius: "18px", backgroundColor: "#FFF8E4", color: GOLD_TEXT, fontWeight: 600, fontSize: "0.88rem", lineHeight: 1.6 }}>
              ภารกิจที่ยังไม่เสร็จ จ่าย {MISSION_SKIP_COST} เหรียญบนกระดานเพื่อข้ามได้
            </Typography>
          )}

          <ActionButton onClick={onPassed} startIcon={<CheckRoundedIcon />} sx={{ mb: 1.25 }}>
            <Box>
              {passed ? "ทายประตู" : "ทำภารกิจครบแล้ว"}
              {!passed && <Box component="span" sx={{ display: "block", fontSize: "0.8rem", fontWeight: 600 }}>(เข้าสู่การทายประตู)</Box>}
            </Box>
          </ActionButton>
          <ActionButton tone="accent" onClick={onNotYet} startIcon={<CloseRoundedIcon />}>
            <Box>
              {passed ? "ยังไม่ทายตอนนี้" : "ยังไม่ครบ"}
              <Box component="span" sx={{ display: "block", fontSize: "0.8rem", fontWeight: 600 }}>(จบเทิร์น กลับไปเล่นต่อ)</Box>
            </Box>
          </ActionButton>
        </Box>
      } />
    </Screen>
  );
}
