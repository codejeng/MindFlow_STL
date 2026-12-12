"use client";

import { Box, Typography } from "@mui/material";
import ActionButton from "@/components/common/ActionButton";
import { useGame, type Player } from "@/context/GameContext";
import { describeEvent } from "@/data/gameLog";
import { Screen, ScreenHeader, PlayerAvatar, cardSx, HEADING, TEXT, MUTED } from "@/components/common/GameUI";

export default function HistoryScreen({ players, onBack }: { players: Player[]; onBack: () => void }) {
  const { gameLog } = useGame();
  const nameOf = (id: string) => players.find((p) => p.id === id)?.name ?? "";

  return (
    <Screen>
      <ScreenHeader onBack={onBack} title="ประวัติการเล่น" subtitle="ล่าสุดอยู่บนสุด" />
      <Box sx={{ ...cardSx, mb: 2.5 }}>
        {gameLog.length === 0 && (
          <Typography sx={{ color: MUTED, fontWeight: 600, textAlign: "center" }}>ยังไม่มีประวัติ</Typography>
        )}
        <Box component="ol" sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexDirection: "column", gap: 1.5 }}>
          {gameLog.map((entry, i) => {
            const player = players.find((p) => p.id === entry.playerId);
            if (!player) return null;
            return (
              <Box component="li" key={i} sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
                <PlayerAvatar player={player} size={36} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography noWrap sx={{ color: HEADING, fontWeight: 800, fontSize: "0.92rem", lineHeight: 1.4 }}>{player.name}</Typography>
                  <Typography sx={{ color: TEXT, fontWeight: 500, fontSize: "0.86rem", lineHeight: 1.45 }}>{describeEvent(entry, nameOf)}</Typography>
                </Box>
                <Typography sx={{ color: MUTED, fontWeight: 700, fontSize: "0.78rem", whiteSpace: "nowrap" }}>เทิร์นที่ {entry.turnNumber}</Typography>
              </Box>
            );
          }).reverse()}
        </Box>
      </Box>
      <ActionButton onClick={onBack}>กลับหน้าหลัก</ActionButton>
    </Screen>
  );
}
