"use client";

import { useState } from "react";
import { Box, Button, Typography } from "@mui/material";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import ActionButton from "@/components/common/ActionButton";
import { MissionGateArt } from "@/components/common/StoryArt";
import { useGame, type Player } from "@/context/GameContext";
import { MISSION_ICON_META } from "@/data/missions";
import { Screen, ScreenHeader, cardSx, PRIMARY, HEADING, TEXT } from "@/components/common/GameUI";
import { Split } from "@/components/common/GameFrame";

const MISSION_SKIP_COST = 7; // Heart Coins, paid on the board

interface MissionGateScreenProps {
  player: Player;
  onBack: () => void;        // opened by mistake, the turn is not used
  onPassed: () => void;
  onNotYet: () => void;      // ends the turn
}

export default function MissionGateScreen({ player, onBack, onPassed, onNotYet }: MissionGateScreenProps) {
  const { checkAllMissionsComplete, completeMissionGoals } = useGame();
  // The app cannot see the coins, so paying takes a second tap to confirm
  const [payingFor, setPayingFor] = useState<string | null>(null);
  const cleared = player.missionGatePassed || checkAllMissionsComplete(player.id);
  const doneCount = player.missions.filter((m) => m.goals.every((g) => g.progress >= g.target)).length;

  return (
    <Screen>
      <ScreenHeader onBack={onBack} title="" />

      <Split left={<Box sx={{ height: 230, mt: -5 }}><MissionGateArt /></Box>} right={

        <Box sx={{ ...cardSx, position: "relative", mt: 1.5, textAlign: "center" }}>
          <Typography sx={{ color: HEADING, fontWeight: 900, fontSize: "1.3rem", lineHeight: 1.4 }}>
            {player.name} ตกที่ Mission Gate!
          </Typography>
          <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.98rem", mb: 2 }}>
            {player.missionGatePassed
            ? "คุณผ่านภารกิจแล้ว ทายประตูได้เลย"
            : "คุณทำภารกิจที่ได้รับสำเร็จแล้วหรือไม่?"}
          </Typography>

          {!player.missionGatePassed && (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1, mb: 2, textAlign: "left" }}>
              {player.missions.map((m) => {
              const complete = m.goals.every((g) => g.progress >= g.target);
              const meta = MISSION_ICON_META[m.goals[0]?.type ?? "life-event"];
              return (
                <Box key={m.missionId} sx={{
                  display: "flex", alignItems: "center", gap: 1.25, p: 1.25, borderRadius: "18px",
                  backgroundColor: complete ? `${PRIMARY}12` : "#FDFAF5",
                  border: `1.5px solid ${complete ? `${PRIMARY}40` : "rgba(180,155,120,0.18)"}`,
                }}>
                  {complete
                    ? <CheckCircleRoundedIcon sx={{ color: PRIMARY, fontSize: "1.6rem" }} />
                    : <meta.Icon sx={{ color: meta.iconColor, fontSize: "1.6rem" }} />}
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ color: HEADING, fontWeight: 700, fontSize: "0.88rem", lineHeight: 1.45 }}>{m.label}</Typography>
                    {m.goals.map((g) => {
                      if (g.progress >= g.target) return null;
                      const goalKey = `${m.missionId}-${g.type}`;
                      const isCoin = g.type === "coin";
                      const paying = payingFor === goalKey;
                      const handleTap = () => {
                        if (isCoin) completeMissionGoals(player.id, "coin", m.missionId);
                        else if (paying) { completeMissionGoals(player.id, g.type); setPayingFor(null); }
                        else setPayingFor(goalKey);
                      };
                      return (
                        <Box key={g.type} sx={{ display: "flex", alignItems: "center", gap: 1, mt: 0.5 }}>
                          {isCoin ? (
                            <Typography sx={{ flex: 1, color: TEXT, fontWeight: 600, fontSize: "0.8rem" }}>นับเหรียญบนกระดาน</Typography>
                          ) : (
                            <>
                              <Box sx={{ flex: 1, height: 7, borderRadius: "4px", backgroundColor: "#EBE3D5", overflow: "hidden" }}>
                                <Box sx={{ height: "100%", width: `${(g.progress / g.target) * 100}%`, backgroundColor: MISSION_ICON_META[g.type].iconColor }} />
                              </Box>
                              <Typography sx={{ color: TEXT, fontWeight: 800, fontSize: "0.8rem" }}>{g.progress}/{g.target}</Typography>
                            </>
                          )}
                          <Button
                            size="small" onClick={handleTap}
                            sx={{
                              textTransform: "none", fontWeight: 800, fontSize: "0.75rem", borderRadius: "10px", px: 1, minWidth: 0,
                              color: paying ? "#FFFFFF" : "#A8512A", backgroundColor: paying ? "#B5582F" : "#FDF0E4",
                              "&:hover": { backgroundColor: paying ? "#9E4A26" : "#FBE2CD" },
                            }}
                          >
                            {isCoin ? `มีครบ ${g.target} เหรียญแล้ว` : paying ? "ยืนยัน จ่ายแล้ว" : `จ่าย ${MISSION_SKIP_COST} เหรียญเพื่อข้าม`}
                          </Button>
                        </Box>
                      );
                    })}
                  </Box>
                </Box>
              );
            })}
            </Box>
        )}

          <ActionButton
          disabled={!cleared} onClick={onPassed} startIcon={<CheckRoundedIcon />}
          sx={{ mb: 1.25 }}
        >
            <Box>
              {cleared ? "สำเร็จแล้ว" : `ทำสำเร็จแล้ว ${doneCount}/${player.missions.length} ภารกิจ`}
              <Box component="span" sx={{ display: "block", fontSize: "0.8rem", fontWeight: 600 }}>
                {cleared ? "(เข้าสู่การทายประตู)" : "ต้องครบก่อนจึงจะทายประตูได้"}
              </Box>
            </Box>
          </ActionButton>
          <ActionButton tone="accent" onClick={onNotYet} startIcon={<CloseRoundedIcon />}>
            <Box>
              {player.missionGatePassed ? "ยังไม่ทายตอนนี้" : "ยังไม่สำเร็จ"}
              <Box component="span" sx={{ display: "block", fontSize: "0.8rem", fontWeight: 600 }}>(จบเทิร์น กลับไปเล่นต่อ)</Box>
            </Box>
          </ActionButton>
        </Box>
      } />
    </Screen>
  );
}
