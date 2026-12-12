"use client";

import { Box, Typography } from "@mui/material";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import ActionButton from "@/components/common/ActionButton";
import { isGameMaster, useGame, type Player } from "@/context/GameContext";
import { ASSIST_POINTS, supportPoints } from "@/data/finalPhase";
import AbilityHistory from "./AbilityHistory";
import { Screen, ScreenHeader, PlayerAvatar, cardSx, PRIMARY, HEADING, TEXT, MUTED, GOLD_TEXT } from "@/components/common/GameUI";

export default function ScoresScreen({ players, onBack }: { players: Player[]; onBack: () => void }) {
  const { abilityHistory } = useGame();

  return (
    <Screen>
      <ScreenHeader onBack={onBack} title="คะแนนช่วยเหลือ" subtitle="สะสมจากการช่วยเพื่อน" />

      <Box sx={{ ...cardSx, mb: 2 }}>
        <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexDirection: "column", gap: 1.25 }}>
          {players.map((p) => {
            const done = p.missions.filter((m) => m.goals.every((g) => g.progress >= g.target)).length;
            const master = isGameMaster(p);
            return (
              <Box component="li" key={p.id} sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
                <PlayerAvatar player={p} size={40} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography noWrap sx={{ color: HEADING, fontWeight: 800, fontSize: "0.95rem", lineHeight: 1.4 }}>{p.name}</Typography>
                  <Typography sx={{ color: master ? PRIMARY : TEXT, fontWeight: 600, fontSize: "0.82rem", lineHeight: 1.4 }}>
                    {master ? "Game Master" : p.missionGatePassed ? "ผ่าน Mission Gate แล้ว" : `ภารกิจสำเร็จ ${done}/${p.missions.length}`}
                  </Typography>
                </Box>
                <Typography sx={{ display: "flex", alignItems: "center", gap: 0.5, color: master ? HEADING : MUTED, fontWeight: 800, fontSize: "1.05rem" }}>
                  <StarRoundedIcon sx={{ color: master ? "#E8B12F" : "#DDD2BF", fontSize: "1.4rem" }} />
                  {supportPoints(abilityHistory, p.id)}
                </Typography>
              </Box>
            );
          })}
        </Box>
      </Box>

      <Typography sx={{ px: 2, py: 1.25, mb: 2, borderRadius: "18px", backgroundColor: "#FFF8E4", color: GOLD_TEXT, fontWeight: 600, fontSize: "0.88rem", lineHeight: 1.6, textAlign: "center" }}>
        เหรียญเก็บไว้บนกระดาน<br />จะนับรวมกับคะแนนช่วยเหลือตอนจบเกม
      </Typography>

      <Box sx={{ ...cardSx, mb: 2.5 }}>
        <Typography component="h2" sx={{ color: HEADING, fontWeight: 800, fontSize: "1rem" }}>ที่มาของคะแนน</Typography>
        <Typography sx={{ color: TEXT, fontWeight: 500, fontSize: "0.84rem", mb: 1.25 }}>
          เพื่อนออกได้ +{ASSIST_POINTS.helped} · เพื่อนยังไม่ออก +{ASSIST_POINTS.stayed}
        </Typography>
        {abilityHistory.length > 0
          ? <AbilityHistory records={abilityHistory} players={players} showMaster />
          : <Typography sx={{ color: MUTED, fontWeight: 600, fontSize: "0.9rem" }}>ยังไม่มีใครใช้ความสามารถ</Typography>}
      </Box>

      <ActionButton onClick={onBack}>กลับหน้าหลัก</ActionButton>
    </Screen>
  );
}
