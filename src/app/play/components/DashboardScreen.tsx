"use client";

import Image from "next/image";
import { Box, ButtonBase, Typography } from "@mui/material";
import CasinoRoundedIcon from "@mui/icons-material/CasinoRounded";
import ActionButton from "@/components/common/ActionButton";
import { GateArt } from "@/components/common/StoryArt";
import { isGameMaster, type Player } from "@/context/GameContext";
import { Screen, PlayerAvatar, CrownIcon, cardSx, PRIMARY, ACCENT, GOLD_TEXT, HEADING, TEXT, MUTED } from "./PlayUI";

interface DashboardScreenProps {
  players: Player[];          // in turn order
  currentPlayer: Player;
  onPlay: () => void;         // pick the space they landed on
  onMissionGate: () => void;
  onOpenMaster: (playerId: string) => void;
}

export default function DashboardScreen({ players, currentPlayer, onPlay, onMissionGate, onOpenMaster }: DashboardScreenProps) {
  const outCount = players.filter(isGameMaster).length;
  const currentIsMaster = isGameMaster(currentPlayer);

  return (
    <Screen>
      <Box sx={{ textAlign: "center" }}>
        <Image src="/images/logo.png" alt="Mindflow" width={120} height={120} priority style={{ objectFit: "contain", margin: "-34px 0 -30px" }} />
        <Typography component="h1" sx={{ color: HEADING, fontWeight: 900, fontSize: "1.4rem", lineHeight: 1.3 }}>
          การเดินทางในเขาวงกต
        </Typography>
        <Box sx={{ height: 150, mt: 0.5 }}><GateArt /></Box>
      </Box>

      {/* Game status */}
      <Box sx={{ ...cardSx, position: "relative", p: 2, mt: 1 }}>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1, px: 0.5 }}>
          <Typography component="h2" sx={{ color: HEADING, fontWeight: 800, fontSize: "1rem" }}>สถานะเกม</Typography>
          <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.82rem" }}>
            ในเขาวงกต {players.length - outCount} คน · ออกแล้ว {outCount} คน
          </Typography>
        </Box>

        <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexDirection: "column", gap: 0.75 }}>
          {players.map((p) => {
            const isCurrent = p.id === currentPlayer.id;
            return (
              <Box
                component="li" key={p.id}
                aria-current={isCurrent ? "true" : undefined}
                sx={{
                  display: "flex", alignItems: "center", gap: 1.25, px: 1.25, py: 0.9, borderRadius: "18px",
                  backgroundColor: isCurrent ? `${PRIMARY}14` : "#FDFAF5",
                  border: `1.5px solid ${isCurrent ? `${PRIMARY}66` : "transparent"}`,
                }}
              >
                <PlayerAvatar player={p} size={38} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography noWrap sx={{ color: HEADING, fontWeight: 800, fontSize: "0.98rem", lineHeight: 1.3 }}>{p.name}</Typography>
                  {isCurrent && <Typography sx={{ color: PRIMARY, fontWeight: 700, fontSize: "0.75rem", lineHeight: 1.3 }}>ตาของคนนี้</Typography>}
                </Box>
                {isGameMaster(p) ? (
                  <ButtonBase
                    onClick={() => onOpenMaster(p.id)}
                    aria-label={`เปิดหน้า Game Master ของ ${p.name}`}
                    sx={{
                      gap: 0.5, px: 1.25, py: 0.9, borderRadius: "12px", color: GOLD_TEXT,
                      background: "linear-gradient(135deg, #F8DC86, #EEC04B)",
                      fontFamily: "inherit", fontWeight: 800, fontSize: "0.78rem",
                    }}
                  >
                    <CrownIcon sx={{ fontSize: "1rem" }} />
                    Game Master
                  </ButtonBase>
                ) : (
                  <Typography sx={{ color: MUTED, fontWeight: 600, fontSize: "0.82rem", whiteSpace: "nowrap" }}>อยู่ในเขาวงกต</Typography>
                )}
              </Box>
            );
          })}
        </Box>

        {outCount > 0 && (
          <Typography sx={{
            mt: 1.25, px: 1.5, py: 1, borderRadius: "16px", textAlign: "center",
            color: ACCENT, backgroundColor: `${ACCENT}12`, fontWeight: 700, fontSize: "0.85rem", lineHeight: 1.5,
          }}>
            ช่วยพาเพื่อนที่เหลือออกจากเขาวงกต
          </Typography>
        )}
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25, mt: 2 }}>
        <ActionButton onClick={onPlay} startIcon={<CasinoRoundedIcon />}>เลือกช่องที่ตก</ActionButton>
        {currentIsMaster ? (
          <ActionButton tone="gold" onClick={() => onOpenMaster(currentPlayer.id)} startIcon={<CrownIcon />}>
            ใช้ความสามารถ Game Master
          </ActionButton>
        ) : (
          <ActionButton tone="gold" onClick={onMissionGate}>เข้าสู่ Mission Gate</ActionButton>
        )}
      </Box>
    </Screen>
  );
}
