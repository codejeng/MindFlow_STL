"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { Box } from "@mui/material";
import { motion } from "framer-motion";
import { CHARACTERS } from "@/context/GameContext";

// ─── Palette (Storytelling mockup, matches the physical board) ───────────────
const GOLD = "#F4CF63";
const GOLD_DARK = "#D9A93A";
const TEAL = "#6FC7B8";
const TEAL_DARK = "#3F9C90";
const PINK = "#F3A7A3";
const PINK_DARK = "#D97F7C";
const LEAF = "#6BB48C";
const LEAF_DARK = "#4A9270";
const CREAM = "#FFF8E4";

const loop = (duration: number, delay = 0) =>
  ({ duration, delay, repeat: Infinity, ease: "easeInOut" }) as const;

// ─── Building blocks ─────────────────────────────────────────────────────────

/** Scales to whatever space the scene leaves it, on phones and desktops alike. */
function Canvas({ children, anchor = "xMidYMid" }: { children: ReactNode; anchor?: "xMidYMid" | "xMidYMax" }) {
  return (
    <svg viewBox="0 0 320 300" preserveAspectRatio={`${anchor} meet`} aria-hidden style={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}>
      {children}
    </svg>
  );
}

interface ArchProps { cx: number; base: number; r: number; spring: number; thickness: number; colors?: [body: string, edge: string, shine: string] }

const archPath = ({ cx, base, r, spring }: Omit<ArchProps, "thickness" | "colors">) =>
  `M${cx - r} ${base} V${spring} A${r} ${r} 0 0 1 ${cx + r} ${spring} V${base}`;

/** Golden brick arch. `spring` is the y where the curve starts. */
function Arch({ thickness, colors = [GOLD, GOLD_DARK, "#FFE9A8"], ...shape }: ArchProps) {
  const [body, edge, shine] = colors;
  const d = archPath(shape);
  return (
    <g fill="none">
      <path d={d} stroke={edge} strokeWidth={thickness + 4} />
      <path d={d} stroke={body} strokeWidth={thickness} />
      <path d={d} stroke={edge} strokeWidth={thickness} strokeDasharray={`2 ${thickness * 1.15}`} opacity="0.7" />
      <path d={d} stroke={shine} strokeWidth={2.5} opacity="0.9" transform={`translate(0 ${-thickness * 0.22})`} />
    </g>
  );
}

function Cloud({ x, y, scale = 1, color = "#FFFFFF" }: { x: number; y: number; scale?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill={color}>
      <circle cx="-30" cy="4" r="17" />
      <circle cx="-8" cy="-7" r="23" />
      <circle cx="18" cy="-3" r="19" />
      <circle cx="38" cy="7" r="13" />
      <rect x="-46" y="4" width="96" height="17" rx="8.5" />
    </g>
  );
}

function Bush({ x, y, scale = 1, color = LEAF }: { x: number; y: number; scale?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill={color}>
      <circle cx="-12" cy="0" r="10" />
      <circle cx="0" cy="-7" r="13" />
      <circle cx="13" cy="0" r="10" />
    </g>
  );
}

function Vine({ x, flip = false }: { x: number; flip?: boolean }) {
  const leaves = [0, 1, 2, 3, 4, 5, 6];
  return (
    <motion.g animate={{ rotate: flip ? [1.5, -1.5, 1.5] : [-1.5, 1.5, -1.5] }} transition={loop(5)} style={{ transformOrigin: `${x}px 270px` }}>
      <g transform={`translate(${x} 0) ${flip ? "scale(-1 1)" : ""}`}>
        <path d="M0 272 C -16 230 14 190 -2 150 S 8 100 0 84" fill="none" stroke={LEAF_DARK} strokeWidth="3" strokeLinecap="round" />
        {leaves.map((i) => (
          <ellipse
            key={i}
            cx={i % 2 ? 11 : -11} cy={256 - i * 27} rx="11" ry="5.5"
            fill={i % 3 ? LEAF : "#8CCBA4"}
            transform={`rotate(${i % 2 ? -32 : 32} ${i % 2 ? 11 : -11} ${256 - i * 27})`}
          />
        ))}
      </g>
    </motion.g>
  );
}

const STAR = "M0 -9 C1.2 -2.4 2.4 -1.2 9 0 C2.4 1.2 1.2 2.4 0 9 C-1.2 2.4 -2.4 1.2 -9 0 C-2.4 -1.2 -1.2 -2.4 0 -9 Z";

function Star({ x, y, scale = 1, delay = 0 }: { x: number; y: number; scale?: number; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <motion.path d={STAR} fill="#F2C24A" animate={{ opacity: [0.35, 1, 0.35], scale: [0.8, 1.15, 0.8] }} transition={loop(2.6, delay)} />
    </g>
  );
}

const HEART = "M0 14 C-22 -2 -14 -19 0 -8 C14 -19 22 -2 0 14 Z";

// ─── Scene 1: the gate of light ──────────────────────────────────────────────

export function GateArt() {
  const gate = { cx: 160, base: 206, r: 62, spring: 104 };
  return (
    <Canvas>
      <defs>
        <linearGradient id="story-gate-light" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#A9E3DC" /><stop offset="0.6" stopColor="#FBE3DC" /><stop offset="1" stopColor="#FFF6D8" />
        </linearGradient>
        <radialGradient id="story-gate-glow">
          <stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
      </defs>
      <Cloud x={46} y={128} scale={0.9} color="#FFFFFFCC" />
      <Cloud x={280} y={104} scale={0.8} color="#FFFFFFCC" />
      <path d={`${archPath(gate)} Z`} fill="url(#story-gate-light)" />
      <motion.circle cx="160" cy="130" r="52" fill="url(#story-gate-glow)" animate={{ opacity: [0.45, 1, 0.45], scale: [0.9, 1.1, 0.9] }} transition={loop(3.2)} />
      <Star x={160} y={118} scale={1.5} />
      <Arch {...gate} thickness={20} />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={98 - i * 11} y={206 + i * 15} width={124 + i * 22} height="15" rx="3" fill={i % 2 ? "#F9CDBB" : "#FCDCCB"} stroke="#EDB7A2" strokeWidth="1.2" />
      ))}
      <Bush x={56} y={244} scale={1.5} />
      <Bush x={266} y={244} scale={1.5} />
      <Bush x={30} y={258} scale={1.3} color="#8CCBA4" />
      <Bush x={292} y={258} scale={1.3} color="#8CCBA4" />
      <Cloud x={60} y={280} scale={1.25} />
      <Cloud x={262} y={280} scale={1.25} />
      <Star x={58} y={62} delay={0.5} />
      <Star x={268} y={44} scale={0.8} delay={1.1} />
    </Canvas>
  );
}

// ─── Scene 2: the maze ───────────────────────────────────────────────────────

const MAZE_PATHS: { d: string; w: number }[] = [
  { d: "M170 306 C 90 292 60 268 120 250", w: 19 },
  { d: "M120 250 C 190 232 262 238 250 214", w: 14 },
  { d: "M250 214 C 238 194 130 206 112 184", w: 11 },
  { d: "M112 184 C 102 166 178 168 186 152", w: 8 },
  { d: "M186 152 C 190 142 162 142 160 128", w: 6 },
  { d: "M120 250 C 70 244 34 252 14 236", w: 13 },
  { d: "M250 214 C 280 214 296 226 314 220", w: 11 },
  { d: "M112 184 C 80 180 62 194 34 196", w: 9 },
  { d: "M186 152 C 216 148 232 166 262 172", w: 7 },
  { d: "M170 306 C 220 296 226 268 290 272", w: 15 },
];

const HILL = "M2 262 C 14 186 96 118 160 118 S 306 186 318 262 Q 318 294 286 294 H 34 Q 2 294 2 262 Z";

export function MazeArt() {
  const door = { cx: 160, base: 128, r: 18, spring: 94 };
  return (
    <Canvas>
      <defs>
        <linearGradient id="story-hill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#B9E2A4" /><stop offset="1" stopColor="#74C08C" />
        </linearGradient>
        <clipPath id="story-hill-clip"><path d={HILL} /></clipPath>
      </defs>
      <Cloud x={62} y={100} scale={0.95} color="#FFFFFFDD" />
      <Cloud x={266} y={88} scale={0.9} color="#FFFFFFDD" />
      <motion.circle cx="160" cy="100" r="46" fill="#FFF3C4" animate={{ opacity: [0.35, 0.9, 0.35], scale: [0.9, 1.15, 0.9] }} transition={loop(3)} />

      <path d={HILL} fill="url(#story-hill)" />
      <g clipPath="url(#story-hill-clip)" fill="none" strokeLinecap="round">
        {MAZE_PATHS.map(({ d, w }) => <path key={d} d={d} stroke="#5FA97A" strokeWidth={w + 4} />)}
        {MAZE_PATHS.map(({ d, w }) => <path key={d} d={d} stroke={CREAM} strokeWidth={w} />)}
      </g>
      {[[60, 224, 0.75], [196, 222, 0.6], [168, 270, 0.9], [66, 280, 1.05], [252, 250, 0.8], [290, 196, 0.55], [84, 168, 0.5], [222, 190, 0.5], [146, 160, 0.4], [300, 292, 1]].map(([x, y, s]) => (
        <Bush key={`${x}-${y}`} x={x} y={y} scale={s} color={s > 0.7 ? "#4FA173" : "#5DAF80"} />
      ))}

      <Cloud x={34} y={286} scale={1} />
      <Cloud x={124} y={294} scale={0.8} />
      <Cloud x={206} y={294} scale={0.85} />
      <Cloud x={288} y={286} scale={1} />

      <path d={`${archPath(door)} Z`} fill={PINK} />
      <line x1="160" y1="78" x2="160" y2="128" stroke={PINK_DARK} strokeWidth="1.5" />
      <path d={HEART} transform="translate(160 104) scale(0.36)" fill={GOLD} />
      <Arch {...door} thickness={7} />
      <Star x={216} y={62} delay={0.4} />
      <Star x={104} y={48} scale={0.8} delay={1} />
      <Star x={282} y={40} scale={0.7} delay={1.6} />
    </Canvas>
  );
}

// ─── Scene 3: a closed door with a heart lock ────────────────────────────────

export function DoorArt() {
  const door = { cx: 160, base: 272, r: 84, spring: 116 };
  return (
    <Canvas>
      <defs>
        <clipPath id="story-door-clip"><path d={`${archPath(door)} Z`} /></clipPath>
      </defs>
      <motion.ellipse cx="160" cy="160" rx="138" ry="128" fill="#FFF1BF" animate={{ opacity: [0.35, 0.75, 0.35] }} transition={loop(3.4)} />
      <path d={`${archPath(door)} Z`} fill={TEAL} />
      <g clipPath="url(#story-door-clip)">
        {[97, 118, 139, 181, 202, 223].map((x) => <line key={x} x1={x} y1="20" x2={x} y2="272" stroke={TEAL_DARK} strokeWidth="2" opacity="0.45" />)}
        <line x1="160" y1="20" x2="160" y2="272" stroke={TEAL_DARK} strokeWidth="3" />
        {[108, 226].map((y) => (
          <g key={y} fill={GOLD} stroke={GOLD_DARK} strokeWidth="1.5">
            <path d={`M76 ${y - 6} H118 L128 ${y} L118 ${y + 6} H76 Z`} />
            <path d={`M244 ${y - 6} H202 L192 ${y} L202 ${y + 6} H244 Z`} />
          </g>
        ))}
      </g>
      <Arch {...door} thickness={22} />
      <motion.g animate={{ scale: [1, 1.06, 1] }} transition={loop(2.2)} style={{ transformOrigin: "160px 168px" }}>
        <path d={HEART} transform="translate(160 170) scale(1.9)" fill={GOLD} stroke={GOLD_DARK} strokeWidth="1.6" />
        <circle cx="160" cy="163" r="6.5" fill="#7A5A1C" />
        <path d="M157 165 L154 180 H166 L163 165 Z" fill="#7A5A1C" />
      </motion.g>
      <Vine x={46} />
      <Vine x={274} flip />
      <Cloud x={58} y={282} scale={1.1} />
      <Cloud x={264} y={282} scale={1.1} />
      <Star x={34} y={58} />
      <Star x={290} y={50} delay={0.8} />
    </Canvas>
  );
}

// ─── Scene 4: the real cards from the box ────────────────────────────────────

const CARDS = [
  { src: "/deck-icons/life-event-cover.png", alt: "การ์ด Life Event", left: "19%", rotate: -13, y: 14, z: 1 },
  { src: "/deck-icons/challenging-moment-cover.png", alt: "การ์ด Challenging Moments", left: "50%", rotate: 0, y: -10, z: 2 },
  { src: "/deck-icons/good-moment-cover.png", alt: "การ์ด Good Moments", left: "81%", rotate: 13, y: 14, z: 1 },
];

export function CardsArt() {
  return (
    <Box sx={{ position: "relative", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Box sx={{ position: "absolute", inset: 0, background: "radial-gradient(circle, rgba(255,233,168,0.75) 0%, rgba(255,233,168,0) 62%)" }} />
      <Box sx={{ position: "relative", width: "100%", maxWidth: 400, aspectRatio: "400 / 230" }}>
        {CARDS.map((c, i) => (
          <Box
            key={c.src}
            sx={{ position: "absolute", left: c.left, top: "50%", width: "37%", transform: "translate(-50%, -50%)", zIndex: c.z }}
          >
            <motion.div
              initial={{ opacity: 0, y: 60, rotate: 0 }}
              animate={{ opacity: 1, y: c.y, rotate: c.rotate }}
              transition={{ type: "spring", stiffness: 110, damping: 13, delay: 0.2 + i * 0.16 }}
            >
              <motion.div animate={{ y: [0, -7, 0] }} transition={loop(3.2, i * 0.5)}>
                <Box sx={{
                  position: "relative", aspectRatio: "471 / 666", borderRadius: "12px", overflow: "hidden",
                  border: "3px solid #FFFFFF", boxShadow: "0 10px 26px rgba(100,70,30,0.22)",
                }}>
                  <Image src={c.src} alt={c.alt} fill sizes="160px" style={{ objectFit: "cover" }} />
                </Box>
              </motion.div>
            </motion.div>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

// ─── Scene 5: the Mission Gate ───────────────────────────────────────────────

export function MissionGateArt() {
  const gate = { cx: 160, base: 270, r: 84, spring: 140 };
  return (
    <Canvas>
      <defs>
        <linearGradient id="story-mission-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8FD6D3" /><stop offset="0.65" stopColor="#FCE6CF" /><stop offset="1" stopColor="#FFF4CF" />
        </linearGradient>
        <radialGradient id="story-mission-glow">
          <stop offset="0" stopColor="#FFF9DD" /><stop offset="1" stopColor="#FFF3B8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d={`${archPath(gate)} Z`} fill="url(#story-mission-sky)" />
      <motion.circle cx="160" cy="176" r="80" fill="url(#story-mission-glow)" animate={{ opacity: [0.5, 1, 0.5], scale: [0.88, 1.08, 0.88] }} transition={loop(2.8)} style={{ transformOrigin: "160px 176px" }} />
      <motion.path d="M160 270 L120 270 L150 196 Z M160 270 L200 270 L170 196 Z" fill="#FFF6D2" animate={{ opacity: [0.2, 0.6, 0.2] }} transition={loop(2.8)} />
      <motion.g animate={{ y: [0, -6, 0] }} transition={loop(2.8)}>
        <path d={HEART} transform="translate(160 172) scale(1.7)" fill="#F7A98F" stroke="#FFFFFF" strokeWidth="2.4" />
      </motion.g>

      {/* Open gate leaves */}
      {[false, true].map((flip) => (
        <g key={String(flip)} transform={flip ? "translate(320 0) scale(-1 1)" : undefined}>
          <path d="M84 270 V150 C 96 160 108 176 116 190 V256 Z" fill={GOLD} stroke={GOLD_DARK} strokeWidth="2" />
          {[92, 100, 108].map((x, i) => <line key={x} x1={x} y1={164 + i * 10} x2={x} y2={265 - i * 4} stroke={GOLD_DARK} strokeWidth="2" opacity="0.6" />)}
        </g>
      ))}
      <Arch {...gate} thickness={20} />

      {/* Banner */}
      <path id="story-banner" d="M54 92 Q160 18 266 92" fill="none" stroke="#C9705C" strokeWidth="44" strokeLinecap="round" />
      <path d="M54 92 Q160 18 266 92" fill="none" stroke="#F0987F" strokeWidth="38" strokeLinecap="round" />
      <text fill="#FFFFFF" fontSize="25" fontWeight="700" textAnchor="middle" dominantBaseline="central" style={{ fontFamily: "var(--font-fredoka), sans-serif" }}>
        <textPath href="#story-banner" startOffset="50%">Mission Gate</textPath>
      </text>
      <Vine x={40} />
      <Vine x={280} flip />
      <Cloud x={56} y={282} scale={1} />
      <Cloud x={266} y={282} scale={1} />
      <Star x={28} y={46} />
      <Star x={294} y={40} delay={0.9} />
    </Canvas>
  );
}

// ─── Scene 6: the players themselves, at sunrise ─────────────────────────────

export function FriendsArt({ characterIds }: { characterIds: string[] }) {
  const friends = characterIds.length > 0
    ? characterIds.map((id) => CHARACTERS.find((c) => c.id === id) ?? CHARACTERS[0])
    : CHARACTERS.slice(0, 4);

  return (
    <Box sx={{ position: "relative", width: "100%", height: "100%", display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
      <Box sx={{ position: "absolute", inset: 0 }}>
        <Canvas anchor="xMidYMax">
          <defs>
            <radialGradient id="story-sun"><stop offset="0" stopColor="#FFF6CF" /><stop offset="0.5" stopColor="#FFE39A" /><stop offset="1" stopColor="#FFE39A" stopOpacity="0" /></radialGradient>
          </defs>
          <motion.circle cx="160" cy="130" r="120" fill="url(#story-sun)" animate={{ scale: [0.94, 1.06, 0.94] }} transition={loop(4)} style={{ transformOrigin: "160px 130px" }} />
          <circle cx="160" cy="130" r="38" fill="#FFF8DC" />
          <Cloud x={52} y={150} color="#FFFFFFE6" />
          <Cloud x={274} y={138} scale={0.9} color="#FFFFFFE6" />
          <path d="M-8 268 C 20 212 100 208 160 204 S 300 212 328 268 Q 328 296 296 296 H 24 Q -8 296 -8 268 Z" fill="#9BD3A0" />
          <path d="M-8 272 C 40 234 110 240 170 236 S 296 238 328 272 Q 328 296 296 296 H 24 Q -8 296 -8 272 Z" fill="#79BF8E" />
        </Canvas>
      </Box>
      <Box sx={{ position: "relative", width: "100%", maxWidth: 400, height: "58%", display: "flex", justifyContent: "center", mb: "14px" }}>
        {friends.map((c, i) => (
          <motion.div
            key={c.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 140, damping: 15, delay: 0.15 + i * 0.12 }}
            style={{ position: "relative", flex: "1 1 0", maxWidth: 110, margin: "0 -6px" }}
          >
            <Image src={c.image} alt="" fill sizes="120px" style={{ objectFit: "contain", objectPosition: "bottom" }} />
          </motion.div>
        ))}
      </Box>
    </Box>
  );
}

// ─── Final Phase: the castle at the end of the maze ──────────────────────────

function Tower({ x, y, w, h, roof }: { x: number; y: number; w: number; h: number; roof: string }) {
  return (
    <g>
      <rect x={x - w / 2} y={y} width={w} height={h} fill="#FBE3CF" stroke="#E2B79A" strokeWidth="1.5" />
      <path d={`M${x - w / 2 - 4} ${y} L${x} ${y - w * 1.25} L${x + w / 2 + 4} ${y} Z`} fill={roof} stroke={PINK_DARK} strokeWidth="1.5" strokeLinejoin="round" />
      <path d={`M${x - 3.5} ${y + 22} V${y + 14} A3.5 3.5 0 0 1 ${x + 3.5} ${y + 14} V${y + 22} Z`} fill="#A9795E" />
      <path d={`M${x} ${y - w * 1.25} v-11 l10 3.5 l-10 3.5`} fill={GOLD} stroke={GOLD_DARK} strokeWidth="1.2" strokeLinejoin="round" />
    </g>
  );
}

export function CastleArt() {
  return (
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMax meet" aria-hidden style={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}>
      <defs>
        <radialGradient id="story-castle-glow"><stop offset="0" stopColor="#FFF1BF" /><stop offset="1" stopColor="#FFF1BF" stopOpacity="0" /></radialGradient>
      </defs>
      <motion.circle cx="160" cy="84" r="98" fill="url(#story-castle-glow)" animate={{ opacity: [0.6, 1, 0.6] }} transition={loop(3.6)} />
      <Cloud x={52} y={62} scale={0.8} color="#FFFFFFEE" />
      <Cloud x={272} y={50} scale={0.75} color="#FFFFFFEE" />
      <path d="M0 180 C 6 136 92 106 160 106 S 314 136 320 180 Z" fill="#A9DBA4" />

      <Tower x={122} y={66} w={22} h={46} roof={PINK} />
      <Tower x={198} y={66} w={22} h={46} roof={PINK} />
      <Tower x={160} y={44} w={28} h={66} roof="#F08F8B" />
      <rect x="126" y="82" width="68" height="32" fill="#FDEBDC" stroke="#E2B79A" strokeWidth="1.5" />
      <path d="M126 82 v-6 h9 v6 h9 v-6 h9 v6 h14 v-6 h9 v6 h9 v-6 h9 v6" fill="#FDEBDC" stroke="#E2B79A" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M150 114 V101 A10 10 0 0 1 170 101 V114 Z" fill={TEAL} stroke={GOLD_DARK} strokeWidth="2.5" />

      <path d="M152 113 C 148 126 206 128 188 142 C 168 156 102 152 112 180 H 164 C 152 162 224 160 226 140 C 228 122 170 124 169 113 Z" fill={CREAM} stroke="#7FBF8C" strokeWidth="2" />
      <Bush x={62} y={154} scale={1} />
      <Bush x={92} y={134} scale={0.65} color="#7CC596" />
      <Bush x={252} y={140} scale={0.8} color="#7CC596" />
      <Bush x={278} y={166} scale={1.1} />
      <Bush x={34} y={174} scale={0.9} color="#7CC596" />
      <Star x={84} y={30} delay={0.3} />
      <Star x={238} y={24} scale={0.8} delay={1} />
    </svg>
  );
}

// ─── Incomplete ending: gates still waiting ahead ────────────────────────────

export function JourneyArt() {
  const lilac: [string, string, string] = ["#CFC3EA", "#A798CE", "#EDE6FA"];
  const gate = { cx: 160, base: 160, r: 42, spring: 84 };
  return (
    <svg viewBox="0 0 320 190" preserveAspectRatio="xMidYMax meet" aria-hidden style={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}>
      <defs>
        <radialGradient id="story-journey-glow"><stop offset="0" stopColor="#FFF4C8" /><stop offset="1" stopColor="#FFF4C8" stopOpacity="0" /></radialGradient>
      </defs>
      <Cloud x={50} y={60} scale={0.8} color="#FFFFFFEE" />
      <Cloud x={274} y={48} scale={0.75} color="#FFFFFFEE" />
      <path d="M0 190 C 10 150 90 134 160 134 S 310 150 320 190 Z" fill="#CBE6C4" />
      <Arch cx={40} base={168} r={17} spring={136} thickness={8} colors={lilac} />
      <Arch cx={280} base={168} r={17} spring={136} thickness={8} colors={lilac} />
      <Arch cx={88} base={160} r={23} spring={118} thickness={10} colors={lilac} />
      <Arch cx={232} base={160} r={23} spring={118} thickness={10} colors={lilac} />
      <motion.circle cx="160" cy="110" r="70" fill="url(#story-journey-glow)" animate={{ opacity: [0.5, 1, 0.5] }} transition={loop(3.2)} />
      <path d={`${archPath(gate)} Z`} fill="#FFF6D8" />
      <Arch {...gate} thickness={14} colors={["#F9CDBB", "#E4A791", "#FFE9DF"]} />
      <path d="M134 161 C 120 176 100 180 92 190 H 228 C 220 180 200 176 186 161 Z" fill={CREAM} />
      <Bush x={66} y={178} scale={0.8} color="#9FD0A8" />
      <Bush x={254} y={178} scale={0.8} color="#9FD0A8" />
      <Star x={160} y={106} scale={1.3} />
      <Star x={104} y={44} delay={0.6} />
      <Star x={220} y={34} scale={0.8} delay={1.2} />
    </svg>
  );
}
