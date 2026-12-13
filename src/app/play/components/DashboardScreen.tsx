"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { Box, Button, ButtonBase, Typography } from "@mui/material";
import CasinoRoundedIcon from "@mui/icons-material/CasinoRounded";
import HourglassTopRoundedIcon from "@mui/icons-material/HourglassTopRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import SportsScoreRoundedIcon from "@mui/icons-material/SportsScoreRounded";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import TaskAltRoundedIcon from "@mui/icons-material/TaskAltRounded";
import ActionButton from "@/components/common/ActionButton";
import { CastleArt, GateArt } from "@/components/common/StoryArt";
import { isGameMaster, useGame, type Player } from "@/context/GameContext";
import { FINAL_LAPS, supportPoints } from "@/data/finalPhase";
import { Screen, PlayerAvatar, CrownIcon, cardSx, PRIMARY, ACCENT, GOLD_TEXT, HEADING, TEXT, MUTED } from "@/components/common/GameUI";
import { Split } from "@/components/common/GameFrame";

interface DashboardScreenProps {
  players: Player[];          // in turn order
  currentPlayer: Player;
  isFinal: boolean;        // someone has left the maze
  onFinish: () => void;    // the group says the laps are done
  onRoll: () => void;
  onPlay: () => void;         // pick the space they landed on
  onMissionGate: () => void;
  onOpenMaster: (playerId: string) => void;
  onScores: () => void;
  onHistory: () => void;
}

export default function DashboardScreen(props: DashboardScreenProps) {
  const { players, currentPlayer, isFinal, onFinish, onRoll, onPlay, onMissionGate, onOpenMaster, onScores, onHistory } = props;
  const { abilityHistory } = useGame();
  const masters = players.filter(isGameMaster);
  const currentIsMaster = isGameMaster(currentPlayer);
  // Open on whoever is playing, or else someone who can still act this round
  const defaultMaster = currentIsMaster ? currentPlayer : masters.find((m) => m.abilityUsesLeft > 0) ?? masters[0];

  return (
    <Screen>
      <Split left={isFinal ? <FinalHeader /> : (
        <Box sx={{ textAlign: "center" }}>
          <Image src="/images/logo.png" alt="Mindflow" width={120} height={120} priority style={{ objectFit: "contain", margin: "-34px 0 -30px" }} />
          <Typography component="h1" sx={{ color: HEADING, fontWeight: 900, fontSize: "1.4rem", lineHeight: 1.3 }}>
            การเดินทางในเขาวงกต
          </Typography>
          <Box sx={{ height: 150, mt: 0.5 }}><GateArt /></Box>
        </Box>
      )} right={<>
        {/* Game status */}
        <Box sx={{ ...cardSx, position: "relative", p: 2, mt: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1, px: 0.5 }}>
            <Typography component="h2" sx={{ color: HEADING, fontWeight: 800, fontSize: "1rem" }}>สถานะผู้เล่น</Typography>
            <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.82rem" }}>
              ในเขาวงกต {players.length - masters.length} คน · ออกแล้ว {masters.length} คน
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
                {isGameMaster(p) && (
                  <Typography aria-label={`คะแนนช่วยเหลือ ${supportPoints(abilityHistory, p.id)}`} sx={{ display: "flex", alignItems: "center", gap: 0.25, color: GOLD_TEXT, fontWeight: 800, fontSize: "0.92rem" }}>
                    <StarRoundedIcon sx={{ color: "#E8B12F", fontSize: "1.2rem" }} />{supportPoints(abilityHistory, p.id)}
                  </Typography>
                )}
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
                  <Typography sx={{ color: MUTED, fontWeight: 600, fontSize: "0.82rem", whiteSpace: "nowrap" }}>
                    {p.missionGatePassed ? "ผ่านภารกิจแล้ว" : "อยู่ในเขาวงกต"}
                  </Typography>
                )}
              </Box>
            );
          })}
          </Box>
        </Box>

        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25, mt: 2 }}>
          <ActionButton onClick={onRoll} startIcon={<CasinoRoundedIcon />}>ทอยลูกเต๋า</ActionButton>
          <Button
            fullWidth variant="outlined" onClick={onPlay}
            sx={{ py: 1.25, borderRadius: "18px", borderWidth: 2, borderColor: `${PRIMARY}66`, color: PRIMARY, fontWeight: 800, fontSize: "0.98rem", textTransform: "none" }}
          >
            เลือกช่องที่ตก
          </Button>
          {isFinal ? (<>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", sm: "repeat(4, 1fr)" }, gap: 1 }}>
              <Tile icon={<CrownIcon />} label="ใช้ความสามารถ" note="Game Master" bg="#FBDDDA" color="#B4534F"
              onClick={() => defaultMaster && onOpenMaster(defaultMaster.id)} />
              <Tile icon={<TaskAltRoundedIcon />} label="Mission Gate" note={currentIsMaster ? "ออกแล้ว" : "ไขปริศนาประตู"} bg="#D8EEF3" color="#2F7F95"
              onClick={onMissionGate} disabled={currentIsMaster} />
              <Tile icon={<StarRoundedIcon />} label="ดูคะแนน" note="สะสม" bg="#FDF0C4" color="#B9801B" onClick={onScores} />
              <Tile icon={<ReceiptLongRoundedIcon />} label="ประวัติการเล่น" note="ล่าสุด" bg="#E9E0F6" color="#7457A8" onClick={onHistory} />
            </Box>
            <Button
                fullWidth variant="outlined" onClick={onFinish} startIcon={<SportsScoreRoundedIcon />}
                sx={{ py: 1.25, borderRadius: "18px", borderWidth: 2, borderColor: `${ACCENT}66`, color: "#A8512A", fontWeight: 800, fontSize: "0.98rem", textTransform: "none" }}
              >
              เดินครบ {FINAL_LAPS} รอบกระดานแล้ว จบเกม
            </Button>
          </>
        ) : (
          <ActionButton tone="gold" onClick={onMissionGate}>เข้าสู่ Mission Gate</ActionButton>
        )}
        </Box>
      </>} />
    </Screen>
  );
}

// ─── Final Phase pieces ──────────────────────────────────────────────────────

function FinalHeader() {
  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
        <Box sx={{ flex: 1 }}>
          <Typography component="h1" sx={{ color: HEADING, fontWeight: 900, fontSize: "1.55rem", lineHeight: 1.2 }}>Final Phase</Typography>
          <Typography sx={{ color: ACCENT, fontWeight: 800, fontSize: "1rem" }}>Escape Together</Typography>
        </Box>
        <Box sx={{
          display: "flex", alignItems: "center", gap: 1, pl: 1.25, pr: 1.75, py: 0.75, borderRadius: "18px",
          backgroundColor: "#FFF8E4", border: "1.5px solid #F0D6A0",
        }}>
          <HourglassTopRoundedIcon sx={{ color: "#C98F1E", fontSize: "1.8rem" }} />
          <Box>
            <Typography sx={{ color: GOLD_TEXT, fontWeight: 700, fontSize: "0.75rem", lineHeight: 1.4 }}>จบเมื่อเดินครบ</Typography>
            <Typography sx={{ color: HEADING, fontWeight: 900, fontSize: "1.15rem", lineHeight: 1.2 }}>{FINAL_LAPS} รอบกระดาน</Typography>
          </Box>
        </Box>
      </Box>
      <Box sx={{ height: 150, mt: 1 }}><CastleArt /></Box>
      <Typography sx={{ color: HEADING, fontWeight: 800, fontSize: "1rem", textAlign: "center", mt: 1 }}>
        ช่วยกันพาทุกคนออกจากเขาวงกต!
      </Typography>
    </Box>
  );
}

interface TileProps { icon: ReactNode; label: string; note: string; bg: string; color: string; onClick: () => void; disabled?: boolean }

function Tile({ icon, label, note, bg, color, onClick, disabled }: TileProps) {
  return (
    <ButtonBase
      onClick={onClick} disabled={disabled}
      sx={{
        flexDirection: "column", justifyContent: "flex-start", px: 0.5, py: 1.25, borderRadius: "20px", minWidth: 0,
        backgroundColor: disabled ? "#EBE3D5" : bg, boxShadow: disabled ? "none" : "0 4px 16px rgba(100,70,30,0.1)",
      }}
    >
      <Box sx={{ color: disabled ? MUTED : color, lineHeight: 0, "& svg": { fontSize: 32 } }}>{icon}</Box>
      <Typography sx={{ color: disabled ? TEXT : HEADING, fontWeight: 800, fontSize: "0.84rem", lineHeight: 1.4, mt: 0.5 }}>{label}</Typography>
      <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.72rem", lineHeight: 1.4 }}>{note}</Typography>
    </ButtonBase>
  );
}
