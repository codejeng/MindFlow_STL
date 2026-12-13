"use client";

import Image from "next/image";
import { Box } from "@mui/material";
import { motion } from "framer-motion";
import IdentityDoor from "@/components/common/IdentityDoor";
import { CHARACTERS } from "@/context/GameContext";
import type { DoorAnswers } from "@/data/doorProfile";

// The whole game in one picture: cards drifting over a hill of personal doors, with
// the players waiting beside them. Laid out on 340 x 320 and shrunk on narrow phones.

const sway = (duration: number, delay = 0) => ({ duration, delay, repeat: Infinity, ease: "easeInOut" }) as const;

const CARDS = [
  { src: "/deck-icons/life-event-cover.png",         left: 18,  top: 30, rotate: -14, drift: [0, 12, 0, -6, 0],  time: 8 },
  { src: "/deck-icons/challenging-moment-cover.png", left: 131, top: 0,  rotate: 2,   drift: [0, -10, 0, 10, 0], time: 9.5 },
  { src: "/deck-icons/good-moment-cover.png",        left: 244, top: 30, rotate: 14,  drift: [0, 6, 0, -12, 0],  time: 8.6 },
];

const DOORS: { look: DoorAnswers; left: number; bottom: number; width: number }[] = [
  { look: { color: "pink", symbol: "book", nature: "flower", approach: "talk", item: "pen" },         left: 34,  bottom: 46, width: 72 },
  { look: { color: "purple", symbol: "key", nature: "star", approach: "invent", item: "charm" },      left: 234, bottom: 46, width: 72 },
  { look: { color: "mint", symbol: "compass", nature: "tree", approach: "act", item: "phone" },       left: 119, bottom: 50, width: 102 },
];

const PLAYERS = [
  { id: "daughter", left: 0,   bottom: 14, size: 58 },
  { id: "grandpa",  left: 88,  bottom: 0,  size: 60 },
  { id: "dad",      left: 192, bottom: 0,  size: 60 },
  { id: "mom",      left: 284, bottom: 14, size: 58 },
];

const SPARK = "M0 -9 C1.2 -2.4 2.4 -1.2 9 0 C2.4 1.2 1.2 2.4 0 9 C-1.2 2.4 -2.4 1.2 -9 0 C-2.4 -1.2 -1.2 -2.4 0 -9 Z";

export default function HomeArt() {
  return (
    <Box role="img" aria-label="การ์ด ประตู และผู้เล่นของ Mindflow" sx={{
      position: "relative", width: 340, height: 320, mx: "auto", flexShrink: 0,
      "@media (max-width: 379px)": { zoom: 0.8 },
      "@media (max-height: 700px) and (max-width: 739px)": { zoom: 0.62 }, // keeps the play button on screen
    }}>
      {/* Hill and path */}
      <Box component="svg" viewBox="0 0 340 320" sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
        <defs>
          <linearGradient id="home-hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#BFE5AB" /><stop offset="1" stopColor="#7CC592" /></linearGradient>
          <radialGradient id="home-glow"><stop offset="0" stopColor="#FFF1B8" /><stop offset="1" stopColor="#FFF1B8" stopOpacity="0" /></radialGradient>
        </defs>
        <motion.circle cx="170" cy="170" r="150" fill="url(#home-glow)" animate={{ opacity: [0.6, 1, 0.6] }} transition={sway(4)} />
        <ellipse cx="170" cy="286" rx="186" ry="52" fill="url(#home-hill)" />
        <path d="M152 262 C 150 282 118 296 130 334 H 214 C 222 300 190 284 188 262 Z" fill="#FFF8E4" opacity="0.9" />
        {[[14, 262], [112, 262], [229, 262], [328, 262]].map(([x, y]) => (
          <g key={x} transform={`translate(${x} ${y})`} fill="#5DAF80"><circle cx="-11" cy="0" r="9" /><circle cx="0" cy="-6" r="12" /><circle cx="12" cy="0" r="9" /></g>
        ))}
        {[[12, 126, 0], [328, 140, 0.9], [112, 36, 0.4], [232, 30, 1.4], [170, 112, 1.9]].map(([x, y, delay]) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
            <motion.path d={SPARK} fill="#F2C24A" animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.25, 0.8] }} transition={sway(2.6, delay)} />
          </g>
        ))}
      </Box>

      {/* Cards float behind the doors */}
      {CARDS.map((c, i) => (
        <Box key={c.src} component={motion.div}
          initial={{ opacity: 0, y: 70, rotate: 0 }} animate={{ opacity: 1, y: 0, rotate: c.rotate }}
          transition={{ type: "spring", stiffness: 90, damping: 13, delay: 0.15 + i * 0.15 }}
          sx={{ position: "absolute", left: c.left, top: c.top, width: 78 }}
        >
          <motion.div animate={{ x: c.drift, y: [0, -11, 0, -7, 0], rotate: [0, 3, 0, -3, 0] }} transition={sway(c.time, i * 0.4)}>
            <Box sx={{ position: "relative", aspectRatio: "471 / 666", borderRadius: "10px", overflow: "hidden", border: "3px solid #FFFFFF", boxShadow: "0 10px 24px rgba(100,70,30,0.2)" }}>
              <Image src={c.src} alt="" fill sizes="160px" style={{ objectFit: "cover" }} priority />
            </Box>
          </motion.div>
        </Box>
      ))}

      {DOORS.map((d, i) => (
        <Box key={d.left} component={motion.div}
          initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 130, damping: 12, delay: 0.35 + i * 0.12 }}
          sx={{ position: "absolute", left: d.left, bottom: d.bottom, transformOrigin: "50% 100%" }}
        >
          <motion.div animate={{ rotate: [0, 1.6, 0, -1.6, 0] }} transition={sway(5.5, i * 0.9)} style={{ transformOrigin: "50% 100%" }}>
            <IdentityDoor look={d.look} width={d.width} />
          </motion.div>
        </Box>
      ))}

      {PLAYERS.map((p, i) => {
        const char = CHARACTERS.find((c) => c.id === p.id) ?? CHARACTERS[0];
        return (
          <Box key={p.id} component={motion.div}
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 + i * 0.1 }}
            sx={{ position: "absolute", left: p.left, bottom: p.bottom, width: p.size, height: p.size * 1.2 }}
          >
            <motion.div animate={{ y: [0, -6, 0] }} transition={sway(1.9, i * 0.35)} style={{ position: "relative", width: "100%", height: "100%" }}>
              <Image src={char.image} alt="" fill sizes="120px" style={{ objectFit: "contain" }} />
            </motion.div>
          </Box>
        );
      })}
    </Box>
  );
}
