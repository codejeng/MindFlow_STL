"use client";

import { useId } from "react";
import { Box, Typography } from "@mui/material";
import type { SvgIconComponent } from "@mui/icons-material";
import FavoriteRoundedIcon from "@mui/icons-material/FavoriteRounded";
import WbSunnyRoundedIcon from "@mui/icons-material/WbSunnyRounded";
import ExtensionRoundedIcon from "@mui/icons-material/ExtensionRounded";
import ExploreRoundedIcon from "@mui/icons-material/ExploreRounded";
import NightlightRoundedIcon from "@mui/icons-material/NightlightRounded";
import LocalFloristRoundedIcon from "@mui/icons-material/LocalFloristRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import MusicNoteRoundedIcon from "@mui/icons-material/MusicNoteRounded";
import AutoStoriesRoundedIcon from "@mui/icons-material/AutoStoriesRounded";
import TerrainRoundedIcon from "@mui/icons-material/TerrainRounded";
import ParkRoundedIcon from "@mui/icons-material/ParkRounded";
import WavesRoundedIcon from "@mui/icons-material/WavesRounded";
import CloudRoundedIcon from "@mui/icons-material/CloudRounded";
import AirRoundedIcon from "@mui/icons-material/AirRounded";
import { DOOR_THEMES, type DoorThemeId } from "@/data/doors";

export const DOOR_ICONS: Record<DoorThemeId, SvgIconComponent> = {
  heart: FavoriteRoundedIcon,
  sun: WbSunnyRoundedIcon,
  puzzle: ExtensionRoundedIcon,
  compass: ExploreRoundedIcon,
  moon: NightlightRoundedIcon,
  bloom: LocalFloristRoundedIcon,
  magic: AutoAwesomeRoundedIcon,
  melody: MusicNoteRoundedIcon,
  wisdom: AutoStoriesRoundedIcon,
  mountain: TerrainRoundedIcon,
  forest: ParkRoundedIcon,
  ocean: WavesRoundedIcon,
  cloud: CloudRoundedIcon,
  wind: AirRoundedIcon,
};

const GOLD = "#F2C94C";
const GOLD_DARK = "#C99A2E";

interface IdentityDoorProps {
  themeId: DoorThemeId;
  width?: number;
  showName?: boolean;
}

/** Arched storybook door. Proportions are 200 x 260; everything scales from `width`. */
export default function IdentityDoor({ themeId, width = 200, showName = true }: IdentityDoorProps) {
  const theme = DOOR_THEMES[themeId];
  const Icon = DOOR_ICONS[themeId];
  const clipId = useId();
  const height = width * 1.3;

  return (
    <Box sx={{ width, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <Box sx={{ position: "relative", width, height }}>
        <svg viewBox="0 0 200 260" width={width} height={height} aria-hidden>
          <defs>
            <clipPath id={clipId}>
              <path d="M38 252 V106 A62 62 0 0 1 162 106 V252 Z" />
            </clipPath>
          </defs>

          {/* Golden arch frame */}
          <path d="M20 256 V100 A80 80 0 0 1 180 100 V256 Z" fill={GOLD} stroke={GOLD_DARK} strokeWidth="3" />
          <path d="M28 256 V102 A72 72 0 0 1 172 102 V256" fill="none" stroke="#FFE7A0" strokeWidth="2" opacity="0.8" />

          {/* Door body + planks */}
          <path d="M38 252 V106 A62 62 0 0 1 162 106 V252 Z" fill={theme.color} />
          <g clipPath={`url(#${clipId})`} stroke={theme.dark} strokeWidth="2.5" opacity="0.55">
            <line x1="69" y1="30" x2="69" y2="252" />
            <line x1="100" y1="30" x2="100" y2="252" />
            <line x1="131" y1="30" x2="131" y2="252" />
          </g>
          <path d="M38 252 V106 A62 62 0 0 1 162 106 V252 Z" fill="none" stroke={theme.dark} strokeWidth="3" />

          {/* Hinges */}
          <rect x="34" y="118" width="26" height="9" rx="4" fill={GOLD} stroke={GOLD_DARK} strokeWidth="1.5" />
          <rect x="34" y="208" width="26" height="9" rx="4" fill={GOLD} stroke={GOLD_DARK} strokeWidth="1.5" />

          {/* Emblem plate */}
          <circle cx="100" cy="140" r="31" fill="#FFF6DD" stroke={GOLD_DARK} strokeWidth="3" />

          {/* Knob */}
          <circle cx="146" cy="180" r="6" fill={GOLD} stroke={GOLD_DARK} strokeWidth="1.5" />

          {/* Threshold */}
          <rect x="12" y="250" width="176" height="10" rx="4" fill="#E3D3B5" />
        </svg>

        <Icon
          sx={{
            position: "absolute",
            left: "50%",
            top: `${(140 / 260) * 100}%`,
            transform: "translate(-50%, -50%)",
            fontSize: width * 0.2,
            color: theme.dark,
          }}
        />
      </Box>

      {showName && (
        <Typography
          sx={{
            mt: 0.75,
            fontWeight: 800,
            fontSize: Math.max(12, width * 0.08),
            color: theme.dark,
            letterSpacing: "0.04em",
            textAlign: "center",
            lineHeight: 1.2,
          }}
        >
          ประตู {theme.name}
          <Box component="span" sx={{ display: "block", fontWeight: 600, fontSize: "0.8em", color: "#8A7560" }}>
            {theme.nameTh}
          </Box>
        </Typography>
      )}
    </Box>
  );
}
