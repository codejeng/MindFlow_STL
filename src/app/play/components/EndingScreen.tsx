"use client";

import { Box, Typography } from "@mui/material";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import SportsScoreRoundedIcon from "@mui/icons-material/SportsScoreRounded";
import ActionButton from "@/components/common/ActionButton";
import { GateArt } from "@/components/common/StoryArt";
import { useGame } from "@/context/GameContext";
import { FINAL_ROUNDS, type EndReason } from "@/data/finalPhase";
import { Screen, cardSx, HEADING, TEXT, GOLD_TEXT } from "@/components/common/GameUI";

const REASON: Record<EndReason, string> = {
  "everyone-out": "ทุกคนออกจากเขาวงกตแล้ว",
  rounds: `ครบ ${FINAL_ROUNDS} รอบของ Final Phase แล้ว`,
  cards: "การ์ด Life Event หมดแล้ว",
  stopped: "จบเกมก่อนกำหนด",
};

/** Same for every ending: says the journey is over before the result is revealed. */
export default function EndingScreen({ onNext }: { onNext: () => void }) {
  const { endReason } = useGame();
  return (
    <Screen>
      <Box sx={{ textAlign: "center", mt: 1 }}>
        <SportsScoreRoundedIcon sx={{ fontSize: "3.2rem", color: HEADING }} />
        <Typography component="h1" sx={{ color: HEADING, fontWeight: 900, fontSize: "1.9rem", lineHeight: 1.2 }}>Game Ending</Typography>
        <Typography sx={{ color: TEXT, fontWeight: 700, fontSize: "1rem" }}>สรุปผลการเดินทาง</Typography>
      </Box>
      <Box sx={{ height: 250, mt: 1 }}><GateArt /></Box>
      <Box sx={{ ...cardSx, position: "relative", textAlign: "center", mt: 1.5, mb: 2.5 }}>
        {endReason && (
          <Typography component="span" sx={{ display: "inline-block", px: 1.5, py: 0.4, mb: 1.25, borderRadius: "10px", fontWeight: 800, fontSize: "0.82rem", color: GOLD_TEXT, backgroundColor: "#FFF1CC" }}>
            {REASON[endReason]}
          </Typography>
        )}
        <Typography role="status" sx={{ color: HEADING, fontWeight: 800, fontSize: "1.15rem", lineHeight: 1.6 }}>
          การเดินทางของทุกคน<br />ในเขาวงกตได้สิ้นสุดลงแล้ว
        </Typography>
        <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.96rem", lineHeight: 1.65, mt: 0.75 }}>
          มาดูกันว่าเป้าหมายของพวกเรา<br />ประสบความสำเร็จหรือไม่
        </Typography>
      </Box>
      <ActionButton tone="gold" onClick={onNext} endIcon={<ChevronRightRoundedIcon />}>ดูผลลัพธ์ของเกม</ActionButton>
    </Screen>
  );
}
