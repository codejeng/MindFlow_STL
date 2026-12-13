"use client";
import { Box, Typography, Button, ButtonBase, CircularProgress, Avatar, Menu, MenuItem } from "@mui/material";
import Image from "next/image";
import { MotionConfig, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useState, type ReactNode } from "react";
import { usePersistedState } from "@/hooks/usePersistedState";
import SportsEsportsRoundedIcon from "@mui/icons-material/SportsEsportsRounded";
import ForumRoundedIcon from "@mui/icons-material/ForumRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";
import ImportContactsRoundedIcon from "@mui/icons-material/ImportContactsRounded";
import FeedbackFAB from "@/components/common/FeedbackFAB";
import ResumeGameButton from "@/components/common/ResumeGameButton";
import { Split, tabletCenter, tabletScale } from "@/components/common/GameFrame";
import ActionButton from "@/components/common/ActionButton";
import HomeArt from "@/components/common/HomeArt";
import StorySky from "@/components/common/StorySky";

const PRIMARY = "#4E7B5E"; // Old brand green
const SKY     = "linear-gradient(180deg, #DDF3EE 0%, #FDF3E4 46%, #FBE3DD 100%)"; // same as the first story scene

export default function Home() {
  const router = useRouter();
  const { user, loading, signOut } = useAuth();
  // A game in progress is kept until a new room is really created
  const [, setSetupStep] = usePersistedState("setup.step", "room");
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  return (
    <MotionConfig reducedMotion="user">
      <Box sx={{
      minHeight: "100dvh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      position: "relative",
      overflowX: "hidden",
      }}>

        <StorySky background={SKY} />

        {/* ── Top right: Auth ── */}
        <Box sx={{ position: "absolute", top: 18, right: 18, zIndex: 10 }}>
          {loading ? (
            <CircularProgress size={20} sx={{ color: PRIMARY }} />
        ) : user ? (
          <>
            <Avatar onClick={(e) => setAnchorEl(e.currentTarget)}
              sx={{ width: 34, height: 34, background: `linear-gradient(135deg,${PRIMARY},#7AA880)`,
                cursor: "pointer", fontSize: "0.85rem", fontWeight: 700 }}>
              {user.email?.charAt(0).toUpperCase()}
            </Avatar>
            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}
              PaperProps={{ sx: { borderRadius: 3, mt: 1, minWidth: 180 } }}>
              <MenuItem disabled sx={{ opacity: 1 }}>
                <PersonOutlineRoundedIcon sx={{ mr: 1, fontSize: 17, color: "#999" }} />
                <Typography variant="body2" noWrap sx={{ maxWidth: 140, color: "#555" }}>{user.email}</Typography>
              </MenuItem>
              <MenuItem onClick={async () => { setAnchorEl(null); await signOut(); router.refresh(); }}
                sx={{ color: "#E05A7A" }}>
                <LogoutRoundedIcon sx={{ mr: 1, fontSize: 17 }} />ออกจากระบบ
              </MenuItem>
            </Menu>
          </>
        ) : (
          <Button size="small" onClick={() => router.push("/login")}
            sx={{
              color: "#5A4A36", fontWeight: 700, textTransform: "none", borderRadius: 6,
              backgroundColor: "rgba(255,255,255,0.75)", px: 2, fontSize: "0.82rem",
              border: "1.5px solid rgba(90,74,54,0.2)",
              backdropFilter: "blur(8px)",
              boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
              "&:hover": { backgroundColor: "rgba(255,255,255,0.9)" },
            }}>
            เข้าสู่ระบบ
          </Button>
        )}
        </Box>

        {/* ── Main content ── */}
        <Box sx={{
        width: "100%", maxWidth: 440, position: "relative", zIndex: 1,
        px: 2.5, pt: { xs: 7.5, sm: 3 }, pb: 11, ...tabletCenter, ...tabletScale,
        }}>
          <Split left={<HomeArt />} right={
            <Box
            component={motion.div} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.25 }}
            sx={{
              position: "relative", mt: 1.5, px: 2.5, pt: 1, pb: 2.5, borderRadius: "32px", textAlign: "center",
              backgroundColor: "rgba(255,255,255,0.88)", border: "1px solid rgba(180,155,120,0.18)", boxShadow: "0 8px 32px rgba(100,70,30,0.12)",
            }}
          >
              <Image src="/images/logo.png" alt="Mindflow" width={190} height={190} priority style={{ objectFit: "contain", margin: "-28px 0 -34px" }} />
              <Typography component="h1" sx={{ color: "#B8606A", fontSize: "1.05rem", lineHeight: 1.4, fontWeight: 800 }}>
                The Path to Understanding Ecosystem
              </Typography>
              <Typography sx={{ color: "#7A6248", fontSize: "0.95rem", lineHeight: 1.6, mt: 0.25, mb: 2 }}>
                สร้างโอกาสให้เด็กและเยาวชน<br />ผ่านจุดเริ่มต้นเล็ก ๆ จากการเล่น
              </Typography>

              <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}>
                <ResumeGameButton />
                <ActionButton
                onClick={() => { setSetupStep("room"); router.push("/setup"); }}
                startIcon={<SportsEsportsRoundedIcon />} endIcon={<ChevronRightRoundedIcon />}
              >
                  เล่นเกม
                </ActionButton>
                <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1.25 }}>
                  <LinkTile icon={<ImportContactsRoundedIcon />} label="วิธีการเล่น" bg="#E2F4EE" color="#2F7F73" onClick={() => router.push("/guide")} />
                  <LinkTile icon={<ForumRoundedIcon />} label="ปรึกษาผู้เชี่ยวชาญ" bg="#FDE9DF" color="#B5582F" onClick={() => router.push("/consult")} />
                </Box>
              </Box>
            </Box>
        } />
        </Box>

        <FeedbackFAB />
      </Box>
    </MotionConfig>
  );
}

interface LinkTileProps { icon: ReactNode; label: string; bg: string; color: string; onClick: () => void }

function LinkTile({ icon, label, bg, color, onClick }: LinkTileProps) {
  return (
    <ButtonBase onClick={onClick} sx={{
      flexDirection: "column", gap: 0.5, px: 0.5, py: 1.5, borderRadius: "20px", backgroundColor: bg, fontFamily: "inherit",
      color: "#2C2218", fontWeight: 800, fontSize: "0.92rem", lineHeight: 1.4, transition: "transform 0.15s",
      "&:hover": { transform: "translateY(-2px)" }, "&:active": { transform: "scale(0.97)" }, "&:focus-visible": { outline: `3px solid ${color}88` },
      "& svg": { color, fontSize: 30 },
    }}>
      {icon}{label}
    </ButtonBase>
  );
}
