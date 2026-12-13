"use client";

import { useId } from "react";
import { Box } from "@mui/material";
import type { SvgIconComponent } from "@mui/icons-material";
import { colorOf, type DoorAnswers } from "@/data/doorProfile";
import { APPROACH_ICONS, ITEM_ICONS, NATURE_ICONS, SYMBOL_ICONS } from "./doorIcons";
import DoorScene from "./DoorScene";

const GOLD = "#F2C94C";
const GOLD_DARK = "#C99A2E";
const BLANK = { color: "#DCCFBA", dark: "#A8977C" };

// Where the nature motif repeats on the door, clear of the emblem, hinges and knob
const MOTIFS = [[66, 94], [134, 94], [56, 162], [146, 142], [74, 188], [127, 197], [60, 234], [140, 234]];

interface IdentityDoorProps {
  look: DoorAnswers;    // parts not answered yet are left blank
  width?: number;       // of the door itself
  scene?: boolean;      // also draw the place behind it; adds 40% to the width
}

/** Arched storybook door drawn from a player's answers. Drawn on 200 x 260 and scaled from `width`. */
export default function IdentityDoor({ look, width = 200, scene = false }: IdentityDoorProps) {
  const { color, dark } = look.color ? colorOf(look.color) : BLANK;
  const clipId = useId();
  const unit = width / 200;
  const [left, top, w, h] = scene ? [-40, -20, 280, 290] : [0, 0, 200, 260];

  const icon = (Icon: SvgIconComponent, x: number, y: number, size: number, opacity = 1, key?: number) => (
    <Icon key={key} sx={{
      position: "absolute", left: (x - left) * unit, top: (y - top) * unit, transform: "translate(-50%, -50%)",
      fontSize: size * unit, color: dark, opacity,
    }} />
  );

  return (
    <Box aria-hidden sx={{ position: "relative", flexShrink: 0, width: w * unit, height: h * unit, borderRadius: scene ? "22px" : 0, overflow: "hidden" }}>
      <svg viewBox={`${left} ${top} ${w} ${h}`} width="100%" height="100%" style={{ display: "block" }}>
        <defs>
          <clipPath id={clipId}><path d="M38 252 V106 A62 62 0 0 1 162 106 V252 Z" /></clipPath>
        </defs>
        {scene && <DoorScene place={look.place} />}

        {/* Golden arch frame */}
        <path d="M20 256 V100 A80 80 0 0 1 180 100 V256 Z" fill={GOLD} stroke={GOLD_DARK} strokeWidth="3" />
        <path d="M28 256 V102 A72 72 0 0 1 172 102 V256" fill="none" stroke="#FFE7A0" strokeWidth="2" opacity="0.8" />

        {/* Door body and planks */}
        <path d="M38 252 V106 A62 62 0 0 1 162 106 V252 Z" fill={color} />
        <g clipPath={`url(#${clipId})`} stroke={dark} strokeWidth="2" opacity="0.35">
          <path d="M69 30 V252 M100 30 V252 M131 30 V252" />
        </g>
        <path d="M38 252 V106 A62 62 0 0 1 162 106 V252 Z" fill="none" stroke={dark} strokeWidth="3" />

        {/* Hinges, knob, threshold */}
        <g fill={GOLD} stroke={GOLD_DARK} strokeWidth="1.5">
          <rect x="34" y="118" width="26" height="9" rx="4" />
          <rect x="34" y="208" width="26" height="9" rx="4" />
          <circle cx="147" cy="176" r="6" />
        </g>
        <rect x="12" y="250" width="176" height="10" rx="4" fill="#E3D3B5" />

        {/* Plates for the symbols */}
        <g fill="#FFF6DD" stroke={GOLD_DARK}>
          <circle cx="100" cy="140" r="33" strokeWidth="3" />
          {look.approach && <circle cx="100" cy="72" r="17" strokeWidth="2" />}
          {look.item && look.item !== "none" && <rect x="84" y="202" width="32" height="32" rx="9" strokeWidth="2" />}
        </g>
      </svg>

      {look.nature && MOTIFS.map(([x, y], i) => icon(NATURE_ICONS[look.nature!], x, y, 23, 0.75, i))}
      {look.symbol && icon(SYMBOL_ICONS[look.symbol], 100, 140, 44)}
      {look.approach && icon(APPROACH_ICONS[look.approach], 100, 72, 23)}
      {look.item && look.item !== "none" && icon(ITEM_ICONS[look.item], 100, 218, 22)}
    </Box>
  );
}
