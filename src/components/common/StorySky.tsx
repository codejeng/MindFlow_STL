"use client";

import { Box } from "@mui/material";
import { AnimatePresence, motion } from "framer-motion";

const CLOUDS = [
  { top: "7%",  width: 150, from: "-20vw", to: "105vw", duration: 70, delay: -20 },
  { top: "24%", width: 110, from: "-20vw", to: "105vw", duration: 95, delay: -60 },
  { top: "58%", width: 180, from: "-25vw", to: "105vw", duration: 85, delay: -45 },
  { top: "78%", width: 130, from: "-20vw", to: "105vw", duration: 110, delay: -90 },
];

/** Pastel sky with drifting clouds. Cross-fades when `background` changes; the clouds carry on. */
export default function StorySky({ background }: { background: string }) {
  return (
    <Box aria-hidden sx={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      <AnimatePresence initial={false}>
        <motion.div
          key={background}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          style={{ position: "absolute", inset: 0, background }}
        />
      </AnimatePresence>
      {CLOUDS.map((c) => (
        <motion.svg
          key={c.top}
          viewBox="0 0 100 44" width={c.width}
          initial={{ x: c.from }} animate={{ x: c.to }}
          transition={{ duration: c.duration, delay: c.delay, repeat: Infinity, ease: "linear" }}
          style={{ position: "absolute", top: c.top, left: 0, opacity: 0.55 }}
        >
          <g fill="#FFFFFF">
            <circle cx="24" cy="27" r="14" /><circle cx="44" cy="19" r="18" /><circle cx="66" cy="23" r="15" /><circle cx="82" cy="30" r="10" />
            <rect x="11" y="27" width="80" height="14" rx="7" />
          </g>
        </motion.svg>
      ))}
    </Box>
  );
}
