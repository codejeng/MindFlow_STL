"use client";

import Image from "next/image";
import { Box, Typography } from "@mui/material";
import { motion } from "framer-motion";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import CelebrationRoundedIcon from "@mui/icons-material/CelebrationRounded";
import DoorFrontRoundedIcon from "@mui/icons-material/DoorFrontRounded";
import { CHARACTERS, type Player, type GameRoom } from "@/context/GameContext";
import { SetupShell, StepHeader, ActionButton, cardSx, PRIMARY, HEADING, TEXT, MUTED, BORDER } from "./SetupUI";

interface ReadyStepProps {
  room: GameRoom;
  players: Player[];
  doorCount: number;
  onStart: () => void;
}

export default function ReadyStep({ room, players, doorCount, onStart }: ReadyStepProps) {
  const realDoors = players.length;
  const decoyDoors = doorCount - realDoors;

  return (
    <SetupShell
      action={
        <ActionButton tone="accent" onClick={onStart} sx={{ flexDirection: "column", py: 1.4 }}>
          เริ่มเรื่องราว
          <Box component="span" sx={{ fontSize: "0.82rem", fontWeight: 600, opacity: 0.9 }}>(เข้าสู่เกม)</Box>
        </ActionButton>
      }
    >
      <StepHeader
        label="4. Game Ready"
        icon={<CelebrationRoundedIcon />}
        title="เตรียมพร้อม!"
        subtitle={`ลงทะเบียนครบแล้ว (${players.length} / ${room.playerCount})`}
      />

      <Box component={motion.div} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} sx={cardSx}>
        {/* Players */}
        <Box sx={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 1.5 }}>
          {players.map((p, i) => {
            const c = CHARACTERS.find((x) => x.id === p.characterId) ?? CHARACTERS[0];
            return (
              <Box
                key={p.id}
                component={motion.div}
                initial={{ opacity: 0, y: 12, scale: 0.85 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.1 + i * 0.08, type: "spring", stiffness: 220 }}
                sx={{ display: "flex", flexDirection: "column", alignItems: "center", width: 66 }}
              >
                <Box sx={{
                  width: 60, height: 60, borderRadius: "50%", position: "relative",
                  backgroundColor: `${c.baseColor}1E`, border: `2.5px solid ${c.baseColor}`,
                }}>
                  <Box sx={{ position: "absolute", inset: 5 }}>
                    <Image src={c.image} alt="" fill sizes="56px" style={{ objectFit: "contain" }} />
                  </Box>
                  <Box sx={{
                    position: "absolute", bottom: -3, right: -3, width: 20, height: 20, borderRadius: "50%",
                    backgroundColor: PRIMARY, border: "2px solid #FFF",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <CheckRoundedIcon sx={{ fontSize: 12, color: "#FFF" }} />
                  </Box>
                </Box>
                <Typography noWrap sx={{ mt: 0.75, fontWeight: 700, fontSize: "0.85rem", color: HEADING, maxWidth: "100%" }}>
                  {p.name}
                </Typography>
              </Box>
            );
          })}
        </Box>

        {/* Doors */}
        <Box sx={{
          mt: 2.5, p: 2, borderRadius: "20px",
          backgroundColor: `${PRIMARY}0C`, border: `1.5px solid ${PRIMARY}26`,
          display: "flex", alignItems: "center", gap: 2,
        }}>
          <Box sx={{
            width: 52, height: 52, borderRadius: "16px", flexShrink: 0,
            backgroundColor: "#FFFFFF", color: PRIMARY,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <DoorFrontRoundedIcon sx={{ fontSize: 30 }} />
          </Box>
          <Box>
            <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.85rem" }}>ระบบได้สร้างประตูทั้งหมด</Typography>
            <Typography sx={{ color: PRIMARY, fontWeight: 900, fontSize: "1.5rem", lineHeight: 1.25 }}>{doorCount} บาน</Typography>
            <Typography sx={{ color: MUTED, fontSize: "0.78rem" }}>
              (ประตูจริง {realDoors} บาน และประตูหลอก {decoyDoors} บาน)
            </Typography>
          </Box>
        </Box>

        <Typography sx={{ color: MUTED, fontSize: "0.78rem", textAlign: "center", mt: 2, pt: 1.75, borderTop: `1px solid ${BORDER}` }}>
          ห้อง {room.name} · รหัสห้อง {room.id}
        </Typography>
      </Box>
    </SetupShell>
  );
}
