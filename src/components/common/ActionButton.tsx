"use client";

import { Button, type ButtonProps } from "@mui/material";

const PRIMARY = "#4E7B5E";
const ACCENT  = "#CF6B3E";
const MUTED   = "#9C8B76";

type Tone = "primary" | "accent" | "gold";

const TONES: Record<Tone, { bg: string; hover: string; shadow: string; color?: string }> = {
  primary: {
    bg: `linear-gradient(135deg, ${PRIMARY} 0%, #6E9C7C 100%)`,
    hover: `linear-gradient(135deg, #3C634A 0%, ${PRIMARY} 100%)`,
    shadow: `0 6px 24px ${PRIMARY}50`,
  },
  accent: {
    bg: `linear-gradient(135deg, ${ACCENT} 0%, #E08A63 100%)`,
    hover: `linear-gradient(135deg, #B5582F 0%, ${ACCENT} 100%)`,
    shadow: "0 8px 28px rgba(207,107,62,0.38)",
  },
  gold: {
    bg: "linear-gradient(135deg, #F8DC86 0%, #EEC04B 100%)",
    hover: "linear-gradient(135deg, #F4CF63 0%, #E0AE35 100%)",
    shadow: "0 6px 22px rgba(217,169,58,0.38)",
    color: "#4A3512",
  },
};

/** Full-width call-to-action used across the pre-game screens. */
export default function ActionButton({ tone = "primary", sx, children, ...rest }: ButtonProps & { tone?: Tone }) {
  const t = TONES[tone];
  return (
    <Button
      fullWidth
      variant="contained"
      size="large"
      {...rest}
      sx={{
        py: 1.85, borderRadius: "18px", textTransform: "none",
        fontWeight: 800, fontSize: "1.1rem", lineHeight: 1.3, letterSpacing: "0.02em",
        background: t.bg, color: t.color ?? "#FFFFFF", boxShadow: t.shadow,
        transition: "transform 0.15s, background 0.2s",
        "&:hover": { background: t.hover, boxShadow: t.shadow },
        "&:active": { transform: "scale(0.97)" },
        "&.Mui-disabled": { background: "#EBE3D5", color: MUTED, boxShadow: "none" },
        ...(sx as object),
      }}
    >
      {children}
    </Button>
  );
}
