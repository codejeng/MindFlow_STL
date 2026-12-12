"use client";

import { Box, Typography } from "@mui/material";
import Image from "next/image";
import { motion } from "framer-motion";
import { isGameMaster, type CharacterDef, type Player } from "@/context/GameContext";
import { ScreenHeader } from "./PlayUI";
import ArrowForwardIosRoundedIcon from "@mui/icons-material/ArrowForwardIosRounded";
import FavoriteRoundedIcon from "@mui/icons-material/FavoriteRounded";
import ChatRoundedIcon from "@mui/icons-material/ChatRounded";
import ExtensionRoundedIcon from "@mui/icons-material/ExtensionRounded";

const PRIMARY = "#4E7B5E";
const BG      = "#FAF5EC";

// ─── Channel menu items ───────────────────────────────────────────────────────
interface ChannelItem {
  id: string;
  label: string;
  iconBg: string;
  iconColor: string;
  Icon: React.ElementType;
}

const MiniGateIcon = ({ color }: { color: string }) => (
  <Box sx={{ 
    width: 22, height: 26, 
    border: `2px solid ${color}`, 
    borderBottom: "none",
    borderRadius: "10px 10px 0 0", 
    position: "relative", 
    display: "flex", alignItems: "center", justifyContent: "center",
    mt: 0.5
  }}>
    <Box sx={{ position: "absolute", bottom: 0, left: "50%", width: "2px", height: "100%", backgroundColor: color, transform: "translateX(-50%)", opacity: 0.5 }} />
    <FavoriteRoundedIcon sx={{ fontSize: "11px", color: color, zIndex: 1, backgroundColor: "#FDF3E3", borderRadius: "50%" }} />
  </Box>
);

const CHANNELS: ChannelItem[] = [
  {
    id: "life-event",
    label: "Life Event",
    iconBg: "#DFF0F5",
    iconColor: "#3B9AB8",
    Icon: ChatRoundedIcon,
  },
  {
    id: "good-moments",
    label: "Good Moments",
    iconBg: "#E6F5EC",
    iconColor: "#4E7B5E",
    Icon: FavoriteRoundedIcon,
  },
  {
    id: "challenge-moments",
    label: "Challenge Moments",
    iconBg: "#F3E8FF",
    iconColor: "#7C5CBF",
    Icon: ExtensionRoundedIcon,
  },
  {
    id: "pass-the-heart",
    label: "Pass The Heart",
    iconBg: "#FFE8E8",
    iconColor: "#D45B5B",
    Icon: FavoriteRoundedIcon,
  },
  {
    id: "mission-gate",
    label: "Mission Gate",
    iconBg: "#FDF3E3",
    iconColor: "#D4A012",
    Icon: () => <MiniGateIcon color="#D4A012" />,
  },
];

// ─── Props ────────────────────────────────────────────────────────────────────
interface Props {
  currentPlayer: Player;
  char?: CharacterDef;
  turnIndex: number;
  totalTurns: number;
  onSelectChannel: (channelId: string) => void;
  onSkip: () => void;   // a Game Master on a Mission Gate has nothing left to unlock
  onBack: () => void;
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function TurnStartScreen({
  currentPlayer, char, turnIndex, totalTurns, onSelectChannel, onSkip, onBack,
}: Props) {
  return (
    <motion.div
      key="turn-start"
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.28 }}
    >
      <ScreenHeader onBack={onBack} title="เลือกช่องที่ตก" />

      {/* Main card */}
      <Box
        sx={{
          backgroundColor: "white",
          borderRadius: 2,
          boxShadow: "0 4px 24px rgba(100,70,30,0.09)",
          border: "1px solid rgba(180,155,120,0.18)",
          overflow: "hidden",
          mb: 2,
        }}
      >
        {/* Player banner */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            px: 3,
            pt: 2.5,
            pb: 2,
            borderBottom: "1px solid rgba(180,155,120,0.15)",
          }}
        >
          {/* Character */}
          <Box
            component={motion.div}
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            sx={{ width: 76, height: 86, position: "relative", flexShrink: 0 }}
          >
            {char && (
              <Image src={char.image} alt={char.name} fill style={{ objectFit: "contain" }} />
            )}
          </Box>

          {/* Name + sub */}
          <Box sx={{ flex: 1 }}>
            <Typography variant="caption" sx={{ color: "#9C8B76", fontWeight: 600, letterSpacing: "0.04em" }}>
              เลือกช่องที่ตก
            </Typography>
            <Typography variant="caption" sx={{ color: "#9C8B76", display: "block",fontWeight: 600, letterSpacing: "0.04em" }}>
              ถึงตาทอยลูกเต๋าของ
            </Typography>
            <Typography fontWeight={900} sx={{ color: "#2C2218", fontSize: "1.2rem", lineHeight: 1.2 }}>
              {currentPlayer.name}
            </Typography>
          </Box>
        </Box>

        {/* Channel list */}
        <Box sx={{ p: 1.5, display: "flex", flexDirection: "column", gap: 1 }}>
          {CHANNELS.map((ch, idx) => (
            <Box
              key={ch.id}
              component={motion.div}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06 }}
              whileTap={{ scale: 0.975 }}
              onClick={() => (ch.id === "mission-gate" && isGameMaster(currentPlayer) ? onSkip() : onSelectChannel(ch.id))}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.75,
                p: 1.4,
                borderRadius: 3,
                cursor: "pointer",
                backgroundColor: BG,
                border: "1.5px solid rgba(180,155,120,0.16)",
                transition: "all 0.15s",
                "&:hover": {
                  borderColor: `${PRIMARY}50`,
                  backgroundColor: `${PRIMARY}06`,
                  transform: "translateX(2px)",
                },
              }}
            >
              {/* CSS Icon circle */}
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: "50%",
                  backgroundColor: ch.iconBg,
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <ch.Icon sx={{ color: ch.iconColor, fontSize: "1.5rem" }} />
              </Box>

              {/* Label */}
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                  fontWeight={700}
                  sx={{ color: "#2C2218", fontSize: "1rem", lineHeight: 1.3 }}
                >
                  {ch.label}
                  {ch.id === "mission-gate" && isGameMaster(currentPlayer) && " (ออกแล้ว จบเทิร์น)"}
                </Typography>
              </Box>

              {/* Chevron */}
              <ArrowForwardIosRoundedIcon sx={{ color: "#C8BAA8", fontSize: "0.85rem" }} />
            </Box>
          ))}
        </Box>
      </Box>

      {/* Turn progress dots */}
      <Box sx={{ display: "flex", justifyContent: "center", gap: 0.75, mt: 1.5 }}>
        {Array.from({ length: Math.min(totalTurns, 8) }).map((_, i) => (
          <Box
            key={i}
            component={motion.div}
            animate={{ width: i === turnIndex % Math.min(totalTurns, 8) ? 20 : 8 }}
            sx={{
              height: 8,
              borderRadius: 4,
              backgroundColor:
                i === turnIndex % Math.min(totalTurns, 8)
                  ? (char?.baseColor ?? PRIMARY)
                  : "rgba(180,155,120,0.3)",
              transition: "background-color 0.3s",
            }}
          />
        ))}
      </Box>
    </motion.div>
  );
}

