"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { Box, IconButton, SvgIcon, Typography, type SvgIconProps } from "@mui/material";
import { motion } from "framer-motion";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import { CHARACTERS, type Player } from "@/context/GameContext";

// ─── Design tokens for the in-game and result screens ───────────────────────────────────
export const PRIMARY = "#4E7B5E";
export const ACCENT  = "#CF6B3E";
export const HEADING = "#2C2218";
export const TEXT    = "#7A6248";
export const MUTED   = "#9C8B76";
export const GOLD    = "#EEC04B";
export const GOLD_TEXT = "#6B4E12";

export const cardSx = {
  backgroundColor: "#FFFFFF",
  borderRadius: "28px",
  p: 2.5,
  boxShadow: "0 4px 24px rgba(100,70,30,0.09)",
  border: "1px solid rgba(180,155,120,0.18)",
} as const;

// ─── Shared pieces ───────────────────────────────────────────────────────────

export function Screen({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.28 }}
    >
      {children}
    </motion.div>
  );
}

interface ScreenHeaderProps { title: ReactNode; subtitle?: ReactNode; onBack?: () => void; right?: ReactNode }

export function ScreenHeader({ title, subtitle, onBack, right }: ScreenHeaderProps) {
  return (
    <Box sx={{ display: "grid", gridTemplateColumns: "64px 1fr 64px", alignItems: "center", mb: 2 }}>
      <Box>
        {onBack && (
          <IconButton onClick={onBack} aria-label="ย้อนกลับ" sx={{ color: HEADING }}>
            <ArrowBackRoundedIcon />
          </IconButton>
        )}
      </Box>
      <Box sx={{ textAlign: "center" }}>
        <Typography component="h1" sx={{ color: HEADING, fontWeight: 900, fontSize: "1.4rem", lineHeight: 1.3 }}>{title}</Typography>
        {subtitle && <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.88rem" }}>{subtitle}</Typography>}
      </Box>
      <Box sx={{ display: "flex", justifyContent: "flex-end" }}>{right}</Box>
    </Box>
  );
}

export function PlayerAvatar({ player, size = 40 }: { player: Player; size?: number }) {
  const char = CHARACTERS.find((c) => c.id === player.characterId) ?? CHARACTERS[0];
  return (
    <Box sx={{
      position: "relative", width: size, height: size, flexShrink: 0,
      borderRadius: "50%", overflow: "hidden", backgroundColor: `${char.baseColor}33`,
    }}>
      {/* The art is a full figure; zoom in on the face */}
      <Box sx={{ position: "absolute", width: "190%", height: "190%", left: "-45%", top: "-8%" }}>
        <Image src={char.image} alt="" fill sizes={`${size * 2}px`} style={{ objectFit: "contain" }} />
      </Box>
    </Box>
  );
}

export function CrownIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M5 16 3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm14 3c0 .6-.4 1-1 1H6c-.6 0-1-.4-1-1v-1h14v1z" />
    </SvgIcon>
  );
}
