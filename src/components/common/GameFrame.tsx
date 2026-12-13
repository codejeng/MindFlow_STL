"use client";

import type { ReactNode } from "react";
import { Box } from "@mui/material";
import CSSParticles from "@/components/common/CSSParticles";

// ─── One layout for phone and tablet ─────────────────────────────────────────
//
// Screens are drawn for a phone-sized column. On a tall tablet the whole column is
// enlarged, so text, pictures and buttons all grow together. A tablet on its side has
// no height to spare, so it keeps the size and long screens split in two (Split).

const TABLET = "@media (min-width: 740px) and (min-height: 900px)";
const TALL_TABLET = "@media (min-width: 800px) and (min-height: 1080px)";
const LARGE_TABLET = "@media (min-width: 1000px) and (min-height: 1200px)";
export const SIDEWAYS = "@media (min-width: 900px) and (max-height: 899px)";
const ANY_TABLET = "@media (min-width: 740px) and (min-height: 600px)";

export const COLUMN = 600;

export const tabletScale = {
  [TABLET]: { zoom: 1.1 },
  [TALL_TABLET]: { zoom: 1.2 },
  [LARGE_TABLET]: { zoom: 1.5 },
} as const;

/** Centres a short screen on a tablet instead of leaving the lower half empty. */
export const tabletCenter = { [ANY_TABLET]: { my: "auto" } } as const;

interface SplitProps { left: ReactNode; right: ReactNode; align?: "center" | "start"; followLeft?: boolean }

/**
 * Two halves of a long screen: stacked as usual, or side by side on a sideways tablet,
 * where `followLeft` keeps the left half in view while the right one scrolls.
 */
export function Split({ left, right, align = "center", followLeft = false }: SplitProps) {
  return (
    <Box sx={{
      [SIDEWAYS]: {
        // Grows past the phone-sized column while staying centred on it
        width: "min(980px, calc(100vw - 48px))", ml: "50%", transform: "translateX(-50%)",
        display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)", columnGap: 3, alignItems: align,
      },
    }}>
      <Box sx={followLeft ? { [SIDEWAYS]: { position: "sticky", top: 24 } } : undefined}>{left}</Box>
      <Box>{right}</Box>
    </Box>
  );
}

interface GameFrameProps { children: ReactNode; topBar?: ReactNode; background?: string }

export default function GameFrame({ children, topBar, background = "#FDF6EE" }: GameFrameProps) {
  return (
    <Box sx={{ minHeight: "100dvh", background, position: "relative", overflowX: "hidden", display: "flex", flexDirection: "column" }}>
      <CSSParticles />
      <Box sx={{
        flex: 1, width: "100%", maxWidth: COLUMN, mx: "auto", px: { xs: 2, sm: 3 }, pt: 3, pb: "max(32px, env(safe-area-inset-bottom))",
        position: "relative", zIndex: 1, display: "flex", flexDirection: "column", ...tabletScale,
      }}>
        {topBar}
        <Box sx={{ width: "100%", ...tabletCenter }}>{children}</Box>
      </Box>
    </Box>
  );
}
