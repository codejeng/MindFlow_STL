"use client";

import { Box, Typography } from "@mui/material";
import CelebrationRoundedIcon from "@mui/icons-material/CelebrationRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import ActionButton from "@/components/common/ActionButton";
import { FriendsArt } from "@/components/common/StoryArt";
import { Screen, cardSx, PRIMARY, ACCENT, HEADING, TEXT } from "@/components/common/GameUI";
import { isGameMaster, useGame, type Player } from "@/context/GameContext";

export default function RecapScreen({ players, resultsReady, onNext }: { players: Player[]; resultsReady: boolean; onNext: () => void }) {
  const { turnNumber, channelHistory } = useGame();
  const facts = [
    { value: turnNumber, label: "เทิร์นที่เล่น" },
    { value: channelHistory.length, label: "การ์ดที่เล่น" },
    { value: `${players.filter(isGameMaster).length}/${players.length}`, label: "ออกจากเขาวงกต" },
  ];

  return (
    <Screen>
      <Box sx={{ textAlign: "center", mt: 1 }}>
        <CelebrationRoundedIcon sx={{ color: ACCENT, fontSize: "3rem" }} />
        <Typography component="h1" sx={{ color: HEADING, fontWeight: 900, fontSize: "1.9rem", lineHeight: 1.3 }}>จบเกมแล้ว!</Typography>
      </Box>
      <Box sx={{ height: 250, mt: 1 }}><FriendsArt characterIds={players.map((p) => p.characterId)} /></Box>

      <Box sx={{ ...cardSx, position: "relative", textAlign: "center", mt: 1.5, mb: 2.5 }}>
        <Typography sx={{ color: HEADING, fontWeight: 800, fontSize: "1.2rem", lineHeight: 1.6 }}>ถึงเวลาสรุปการเรียนรู้ของทุกคน</Typography>
        <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.94rem", lineHeight: 1.7, mt: 0.5 }}>
          บางสิ่งที่คุณมองเห็นในตัวเอง<br />อาจแตกต่างจากสิ่งที่เพื่อนมองเห็น
        </Typography>
        <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 1, mt: 2 }}>
          {facts.map((f) => (
            <Box key={f.label} sx={{ py: 1.25, borderRadius: "18px", backgroundColor: "#F3F7F2" }}>
              <Typography sx={{ color: PRIMARY, fontWeight: 900, fontSize: "1.35rem", lineHeight: 1.3 }}>{f.value}</Typography>
              <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.76rem" }}>{f.label}</Typography>
            </Box>
          ))}
        </Box>
      </Box>
      <ActionButton tone="gold" onClick={onNext} endIcon={<ChevronRightRoundedIcon />}>{resultsReady ? "ดูผลการเรียนรู้" : "เริ่มบันทึกคะแนน"}</ActionButton>
    </Screen>
  );
}
