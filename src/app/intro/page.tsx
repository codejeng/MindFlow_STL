"use client";

import { useEffect, type ReactNode } from "react";
import Image from "next/image";
import { Box, Button, Typography } from "@mui/material";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import SkipNextRoundedIcon from "@mui/icons-material/SkipNextRounded";
import ClientOnly from "@/components/common/ClientOnly";
import { tabletScale } from "@/components/common/GameFrame";
import ActionButton from "@/components/common/ActionButton";
import { usePersistedState } from "@/hooks/usePersistedState";
import { useGame } from "@/context/GameContext";
import { GateArt, MazeArt, DoorArt, CardsArt, MissionGateArt, FriendsArt } from "@/components/common/StoryArt";

const PRIMARY = "#4E7B5E";
const ACCENT  = "#CF6B3E";
const HEADING = "#2C2218";
const TEXT    = "#7A6248";

// Missions are dealt here before the board opens at /play.
const NEXT_ROUTE = "/mission-start";

const Key = ({ children }: { children: ReactNode }) => (
  <Box component="span" sx={{ color: PRIMARY, fontWeight: 800 }}>{children}</Box>
);

// ─── Script ──────────────────────────────────────────────────────────────────

interface Scene {
  id: string;
  sky: string;           // page background for this scene
  title: ReactNode;      // line above the picture
  art: ReactNode;
  body: ReactNode;       // text card below the picture
  action: string;
}

const buildScenes = (characterIds: string[]): Scene[] => [
  {
    id: "welcome",
    sky: "linear-gradient(180deg, #DDF3EE 0%, #FDF3E4 48%, #FBE3DD 100%)",
    title: <Image src="/images/logo.png" alt="Mindflow" width={190} height={190} priority style={{ objectFit: "contain", margin: "-34px 0 -40px" }} />,
    art: <GateArt />,
    body: (
      <>
        <Box component="span" sx={{ display: "block", color: HEADING, fontWeight: 900, fontSize: "1.45rem", lineHeight: 1.35, mb: 0.5 }}>
          ยินดีต้อนรับสู่ Mindflow
        </Box>
        การเดินทางค้นพบตัวตน<br />และเชื่อมโยงกับเพื่อน
      </>
    ),
    action: "เริ่มเรื่องราว",
  },
  {
    id: "maze",
    sky: "linear-gradient(180deg, #FBDDE0 0%, #FDEFE2 45%, #E3F3DF 100%)",
    title: <>ณ สถานที่แห่งหนึ่ง...<br />มีเขาวงกตลึกลับ<br />ที่เต็มไปด้วยประตูมากมาย</>,
    art: <MazeArt />,
    body: <>แต่ละประตูซ่อน<Key>เรื่องราวและตัวตน</Key><br />ของใครบางคนเอาไว้...</>,
    action: "ถัดไป",
  },
  {
    id: "goal",
    sky: "linear-gradient(180deg, #FFF3CF 0%, #FDF1E1 50%, #FBE0DC 100%)",
    title: <>วันนี้...<br />ทุกคนได้ก้าวเข้ามา<br />ในเขาวงกตแห่งนี้</>,
    art: <DoorArt />,
    body: (
      <>
        คุณได้รับรู้แล้วว่า<br />
        ประตูบานใดเป็น <Key>&ldquo;ประตูของคุณ&rdquo;</Key><br />
        แต่สิ่งที่ท้าทายกว่านั้น คือการค้นหาว่า<br />
        <Key>&ldquo;ประตูบานใดเป็นของเพื่อนร่วมทาง&rdquo;</Key>
      </>
    ),
    action: "ถัดไป",
  },
  {
    id: "learning",
    sky: "linear-gradient(180deg, #FCE1DE 0%, #FEF4DC 50%, #E1F2E9 100%)",
    title: <>ตลอดการเดินทาง<br />คุณจะได้พบกับ...</>,
    art: <CardsArt />,
    body: (
      <>
        เรื่องราว เหตุการณ์ และภารกิจที่หลากหลาย<br />
        จง<Key>เปิดใจ เล่าเรื่องราว รับฟังมุมมอง</Key><br />
        และเรียนรู้ซึ่งกันและกัน
      </>
    ),
    action: "ถัดไป",
  },
  {
    id: "mission-gate",
    sky: "linear-gradient(180deg, #D8F0EC 0%, #FDF3DD 50%, #FBE2D6 100%)",
    title: <>ระหว่างทาง...<br />คุณอาจพบกับ <Key>Mission Gate</Key></>,
    art: <MissionGateArt />,
    body: (
      <>
        เมื่อคุณทำภารกิจสำเร็จ<br />คุณจะได้รับสิทธิ์ในการไขปริศนา<br />
        <Key>&ldquo;เลือกประตูของคุณและประตูของเพื่อน<br />ให้ถูกต้องทั้งหมดในครั้งเดียว&rdquo;</Key>
      </>
    ),
    action: "ถัดไป",
  },
  {
    id: "start",
    sky: "linear-gradient(180deg, #FAD9DC 0%, #FEE9CF 50%, #DDF0DC 100%)",
    title: (
      <>
        <Box component="span" sx={{ fontSize: "1.3em" }}>จำไว้ว่า...</Box><br />
        การเดินทางครั้งนี้ไม่ได้มีเป้าหมายเพียงแค่<br />การหาทางออกจากเขาวงกต<br />
        แต่คือการ <Key>&ldquo;ค้นพบตัวเอง&rdquo;</Key><br />ผ่านมุมมองของเพื่อน และการเปิดใจให้กัน
      </>
    ),
    art: <FriendsArt characterIds={characterIds} />,
    body: <Box component="span" sx={{ color: HEADING, fontWeight: 800, fontSize: "1.05rem" }}>พร้อมเริ่มการเดินทางแล้วหรือยัง?</Box>,
    action: "เข้าสู่เขาวงกต",
  },
];

// ─── Drifting sky, kept mounted so clouds do not jump between scenes ─────────

const SKY_CLOUDS = [
  { top: "7%",  width: 150, from: "-20vw", to: "105vw", duration: 70, delay: -20 },
  { top: "24%", width: 110, from: "-20vw", to: "105vw", duration: 95, delay: -60 },
  { top: "58%", width: 180, from: "-25vw", to: "105vw", duration: 85, delay: -45 },
  { top: "78%", width: 130, from: "-20vw", to: "105vw", duration: 110, delay: -90 },
];

function Sky({ background }: { background: string }) {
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
      {SKY_CLOUDS.map((c) => (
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

// ─── Page ────────────────────────────────────────────────────────────────────

const ghostButton = {
  color: TEXT, fontWeight: 700, fontSize: "0.9rem", textTransform: "none",
  borderRadius: "14px", px: 1.5, py: 0.75, minWidth: 0,
  "&:hover": { backgroundColor: "rgba(255,255,255,0.55)" },
} as const;

function Intro() {
  const router = useRouter();
  const { players } = useGame();
  const [index, setIndex] = usePersistedState("intro.scene", 0);

  // The game has started, so opening /setup from here on means starting a new one
  const [, setSetupStep] = usePersistedState("setup.step", "room");
  useEffect(() => setSetupStep("room"), [setSetupStep]);

  const scenes = buildScenes(players.map((p) => p.characterId));
  const scene  = scenes[index];
  const isLast = index === scenes.length - 1;

  const enterGame = () => router.push(NEXT_ROUTE);

  return (
    <MotionConfig reducedMotion="user">
      <Box sx={{ position: "relative", minHeight: "100dvh", display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <Sky background={scene.sky} />

        <Box sx={{
          position: "relative", zIndex: 1, flex: 1,
          width: "100%", maxWidth: 520, mx: "auto", px: 2.5,
          pt: 1.5, pb: "max(20px, env(safe-area-inset-bottom))",
          display: "flex", flexDirection: "column", ...tabletScale,
        }}>
          {/* Top bar */}
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", minHeight: 40 }}>
            {index > 0 ? (
              <Button onClick={() => setIndex(index - 1)} startIcon={<ArrowBackRoundedIcon />} sx={ghostButton}>ย้อนกลับ</Button>
            ) : <span />}
            {!isLast && (
              <Button onClick={enterGame} endIcon={<SkipNextRoundedIcon />} sx={ghostButton}>ข้ามเรื่องราว</Button>
            )}
          </Box>

          {/* Scene */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={scene.id}
              initial={{ opacity: 0, x: 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -28 }}
              transition={{ duration: 0.32 }}
              aria-live="polite"
              style={{ flex: 1, display: "flex", flexDirection: "column", textAlign: "center" }}
            >
              <Typography component="h1" sx={{
                color: HEADING, fontWeight: 800, lineHeight: 1.5, pt: 1,
                fontSize: isLast ? "1.02rem" : "1.25rem",
              }}>
                {scene.title}
              </Typography>

              {/* Takes whatever height is left; never collapses on short phones */}
              <Box sx={{ position: "relative", flex: "1 1 0", minHeight: 210, my: 1.5 }}>
                <Box sx={{ position: "absolute", inset: 0 }}>{scene.art}</Box>
              </Box>

              <Box
                component={motion.div}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                sx={{
                  backgroundColor: "rgba(255,255,255,0.9)", borderRadius: "28px",
                  px: 2, py: 2, color: TEXT, fontWeight: 500, fontSize: "0.98rem", lineHeight: 1.65,
                  border: "1px solid rgba(180,155,120,0.18)", boxShadow: "0 4px 24px rgba(100,70,30,0.09)",
                }}
              >
                {scene.body}
              </Box>
            </motion.div>
          </AnimatePresence>

          {/* Progress */}
          <Box role="img" aria-label={`ฉากที่ ${index + 1} จาก ${scenes.length}`} sx={{ display: "flex", justifyContent: "center", gap: 1, my: 2 }}>
            {scenes.map((s, i) => (
              <Box key={s.id} sx={{
                height: 8, width: i === index ? 22 : 8, borderRadius: "4px", transition: "all 0.3s",
                backgroundColor: i === index ? (isLast ? ACCENT : PRIMARY) : "rgba(122,98,72,0.28)",
              }} />
            ))}
          </Box>

          <ActionButton
            tone={isLast ? "accent" : "primary"}
            onClick={isLast ? enterGame : () => setIndex(index + 1)}
            endIcon={isLast ? undefined : <ArrowForwardRoundedIcon />}
            sx={isLast ? { flexDirection: "column", py: 1.2 } : undefined}
          >
            {scene.action}
            {isLast && (
              <Box component="span" sx={{ fontSize: "0.78rem", fontWeight: 600, letterSpacing: "0.08em", opacity: 0.92 }}>(ENTER THE MAZE)</Box>
            )}
          </ActionButton>
        </Box>
      </Box>
    </MotionConfig>
  );
}

export default function IntroPage() {
  return <ClientOnly><Intro /></ClientOnly>;
}
