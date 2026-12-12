"use client";

import type { ReactNode } from "react";
import { Box, Button, Typography, type ButtonProps, type SxProps, type Theme } from "@mui/material";
import { motion } from "framer-motion";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import CSSParticles from "@/components/common/CSSParticles";

// ─── Design tokens (shared with the main site, see agents.md) ─────────────────
export const BG_TOP  = "#FDFBF7";
export const BG_BOT  = "#F5EFE6";
export const PRIMARY = "#4E7B5E";
export const ACCENT  = "#CF6B3E";
export const HEADING = "#2C2218";
export const TEXT    = "#7A6248";
export const MUTED   = "#9C8B76";
export const FIELD   = "#FDFAF5";
export const BORDER  = "rgba(180,155,120,0.22)";

export const cardSx = {
  backgroundColor: "#FFFFFF",
  borderRadius: "28px",
  p: 2.5,
  boxShadow: "0 4px 24px rgba(100,70,30,0.09)",
  border: "1px solid rgba(180,155,120,0.18)",
} as const;

export const fieldSx = {
  backgroundColor: FIELD,
  borderRadius: "16px",
  px: 2,
  py: 1.3,
  border: `1.5px solid ${BORDER}`,
} as const;

// ─── Screen shell ────────────────────────────────────────────────────────────

interface SetupShellProps {
  onBack?: () => void;
  children: ReactNode;
  action?: ReactNode;
}

export function SetupShell({ onBack, children, action }: SetupShellProps) {
  return (
    <Box sx={{
      minHeight: "100dvh",
      background: `linear-gradient(170deg, ${BG_TOP} 0%, ${BG_BOT} 100%)`,
      position: "relative",
      overflowX: "hidden",
    }}>
      <CSSParticles />

      <Box sx={{
        width: "100%", maxWidth: 480, mx: "auto", px: 2.5,
        pt: 3, pb: action ? 18 : 6,
        position: "relative", zIndex: 1,
      }}>
        <Box sx={{ minHeight: 40, mb: 1.5 }}>
          {onBack && (
            <Button
              onClick={onBack}
              startIcon={<ArrowBackRoundedIcon />}
              sx={{
                color: TEXT, textTransform: "none", fontWeight: 600,
                borderRadius: "12px", px: 1.5, py: 0.75,
                "&:hover": { backgroundColor: `${PRIMARY}12` },
              }}
            >
              ย้อนกลับ
            </Button>
          )}
        </Box>
        {children}
      </Box>

      {action && (
        <Box sx={{
          position: "fixed", left: 0, right: 0, bottom: 0, zIndex: 10,
          px: 2.5, pt: 4, pb: "max(24px, env(safe-area-inset-bottom))",
          background: "linear-gradient(180deg, transparent 0%, rgba(247,242,234,0.97) 35%, #F6F0E7 100%)",
        }}>
          <Box sx={{ maxWidth: 480, mx: "auto" }}>{action}</Box>
        </Box>
      )}
    </Box>
  );
}

// ─── Header ──────────────────────────────────────────────────────────────────

interface StepHeaderProps {
  label: string;
  icon?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
}

export function StepHeader({ label, icon, title, subtitle }: StepHeaderProps) {
  return (
    <Box
      component={motion.div}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      sx={{ textAlign: "center", mb: 3 }}
    >
      {icon && (
        <Box sx={{
          width: 68, height: 68, borderRadius: "50%", mx: "auto", mb: 1.5,
          backgroundColor: `${PRIMARY}14`, color: PRIMARY,
          display: "flex", alignItems: "center", justifyContent: "center",
          "& svg": { fontSize: 36 },
        }}>
          {icon}
        </Box>
      )}
      <Typography
        component="span"
        sx={{
          display: "inline-block",
          backgroundColor: `${PRIMARY}15`, color: PRIMARY,
          fontWeight: 800, fontSize: "0.72rem", letterSpacing: "0.12em", textTransform: "uppercase",
          borderRadius: "8px", px: 1.5, py: 0.4, mb: 1,
        }}
      >
        {label}
      </Typography>
      <Typography sx={{ color: HEADING, fontWeight: 900, fontSize: "1.75rem", letterSpacing: "-0.02em", lineHeight: 1.3 }}>
        {title}
      </Typography>
      {subtitle && (
        <Typography sx={{ color: TEXT, fontWeight: 700, fontSize: "1rem", mt: 0.5 }}>
          {subtitle}
        </Typography>
      )}
    </Box>
  );
}

// ─── Buttons ─────────────────────────────────────────────────────────────────

type Tone = "primary" | "accent";

const TONES: Record<Tone, { bg: string; hover: string; shadow: string }> = {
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
};

export function ActionButton({ tone = "primary", sx, children, ...rest }: ButtonProps & { tone?: Tone }) {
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
        background: t.bg, color: "#FFFFFF", boxShadow: t.shadow,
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

// ─── Form bits ───────────────────────────────────────────────────────────────

export function FieldLabel({ children, hint, sx }: { children: ReactNode; hint?: ReactNode; sx?: SxProps<Theme> }) {
  return (
    <Box sx={{ mb: 0.85, ...(sx as object) }}>
      <Typography sx={{ color: HEADING, fontWeight: 800, fontSize: "0.92rem" }}>{children}</Typography>
      {hint && <Typography sx={{ color: MUTED, fontSize: "0.78rem" }}>{hint}</Typography>}
    </Box>
  );
}

export function ProgressDots({ total, current }: { total: number; current: number }) {
  return (
    <Box sx={{ display: "flex", justifyContent: "center", gap: 1 }} aria-label={`ผู้เล่นคนที่ ${current + 1} จาก ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <Box
          key={i}
          component={motion.div}
          animate={{ width: i === current ? 22 : 8 }}
          sx={{
            height: 8, borderRadius: "4px",
            backgroundColor: i <= current ? PRIMARY : "rgba(180,155,120,0.35)",
            opacity: i < current ? 0.45 : 1,
          }}
        />
      ))}
    </Box>
  );
}
