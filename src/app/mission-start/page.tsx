"use client";

import { Box, Typography } from "@mui/material";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import StyleRoundedIcon from "@mui/icons-material/StyleRounded";
import ActionButton from "@/components/common/ActionButton";
import ClientOnly from "@/components/common/ClientOnly";
import GameFrame, { Split } from "@/components/common/GameFrame";
import { PlayerAvatar, ScreenHeader, cardSx, HEADING, TEXT } from "@/components/common/GameUI";
import PageTransition from "@/components/common/PageTransition";
import { useGame } from "@/context/GameContext";

const CARD_COLORS = ["#F4CF63", "#F3A7A3", "#6FC7B8"];

/** Three mission cards fanned out, gently swaying. */
function MissionCards() {
  return (
    <Box aria-hidden sx={{ position: "relative", height: 190, width: 260, mx: "auto", mb: 2 }}>
      {CARD_COLORS.map((color, i) => (
        <Box key={color} sx={{ position: "absolute", left: 80 + (i - 1) * 66, top: i === 1 ? 8 : 26, zIndex: i === 1 ? 1 : 0 }}>
          <motion.div
            animate={{ y: [0, -8, 0], rotate: [(i - 1) * 13, (i - 1) * 13 + 2.5, (i - 1) * 13] }}
            transition={{ duration: 3.2, delay: i * 0.45, repeat: Infinity, ease: "easeInOut" }}
          >
            <Box sx={{
              width: 100, height: 140, borderRadius: "16px", border: "4px solid #FFFFFF", backgroundColor: color, boxShadow: "0 10px 24px rgba(100,70,30,0.2)",
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 0.5, color: "#FFFFFF",
            }}>
              <StyleRoundedIcon sx={{ fontSize: 44 }} />
              <Typography sx={{ fontWeight: 800, fontSize: "0.95rem", color: HEADING }}>Mission</Typography>
            </Box>
          </motion.div>
        </Box>
      ))}
    </Box>
  );
}

function MissionStart() {
  const router = useRouter();
  const { players, turnOrder, setGameStartTime, setGamePhase } = useGame();
  const orderedPlayers = turnOrder.map((id) => players.find((p) => p.id === id)).filter((p) => p !== undefined);

  const handleStart = () => {
    setGameStartTime(Date.now());
    setGamePhase("playing");
    router.push("/play");
  };

  return (
    <PageTransition>
      <GameFrame>
        <ScreenHeader onBack={() => router.push("/intro")} title="แจกการ์ดภารกิจ" subtitle="ก่อนเริ่มเดินบนกระดาน" />
        <Split left={<MissionCards />} right={
          <Box sx={{ ...cardSx, textAlign: "center" }}>
            <Typography sx={{ color: HEADING, fontWeight: 900, fontSize: "1.2rem", lineHeight: 1.5 }}>
              แจกการ์ด Mission ให้ผู้เล่นทุกคน
            </Typography>
            <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.95rem", lineHeight: 1.6, mb: 2 }}>
              เก็บการ์ดไว้กับตัวและเช็กความคืบหน้าเอง<br />เมื่อทำครบแล้วไปที่ Mission Gate เพื่อทายประตู
            </Typography>
            <Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 1.5, mb: 2.5 }}>
              {orderedPlayers.map((p) => (
                <Box key={p.id} sx={{ width: 72 }}>
                  <Box sx={{ display: "flex", justifyContent: "center" }}><PlayerAvatar player={p} size={56} /></Box>
                  <Typography noWrap sx={{ color: HEADING, fontWeight: 700, fontSize: "0.85rem", mt: 0.5 }}>{p.name}</Typography>
                </Box>
              ))}
            </Box>
            <ActionButton onClick={handleStart}>แจกครบแล้ว เริ่มเกม</ActionButton>
          </Box>
        } />
      </GameFrame>
    </PageTransition>
  );
}

export default function MissionStartPage() {
  return <ClientOnly><MissionStart /></ClientOnly>;
}
