"use client";

import { useState, type ReactNode } from "react";
import { Box, ButtonBase, Typography } from "@mui/material";
import { motion } from "framer-motion";
import RouteRoundedIcon from "@mui/icons-material/RouteRounded";
import StyleRoundedIcon from "@mui/icons-material/StyleRounded";
import ActionButton from "@/components/common/ActionButton";
import { ABILITY_USES_PER_TURN, isGameMaster, useGame, type AbilityId, type Player } from "@/context/GameContext";
import { Screen, ScreenHeader, PlayerAvatar, CrownIcon, cardSx, PRIMARY, GOLD, GOLD_TEXT, HEADING, TEXT } from "./PlayUI";

const ABILITIES: { id: AbilityId; name: string; detail: string; icon: ReactNode; bg: string; color: string; done: (name: string) => string }[] = [
  {
    id: "path", name: "Path Control", detail: "เปลี่ยนเส้นทางบนกระดาน",
    icon: <RouteRoundedIcon />, bg: "#E0F2E6", color: "#3E8A5B",
    done: (name) => `เปลี่ยนเส้นทางบนกระดานเพื่อช่วย ${name} ได้เลย`,
  },
  {
    id: "card", name: "Card Control", detail: "เลือก/สลับการ์ดให้ผู้เล่น",
    icon: <StyleRoundedIcon />, bg: "#FDE4E1", color: "#C4615D",
    done: (name) => `เลือกหรือสลับการ์ดให้ ${name} ได้เลย`,
  },
];

interface GameMasterScreenProps {
  master: Player;
  players: Player[];
  onDone: () => void;
}

export default function GameMasterScreen({ master, players, onDone }: GameMasterScreenProps) {
  const { spendAbility } = useGame();
  const [ability, setAbility] = useState<AbilityId | null>(null);
  const [targetId, setTargetId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const left = master.abilityUsesLeft;
  const inMaze = players.filter((p) => !isGameMaster(p));
  const target = inMaze.find((p) => p.id === targetId);
  const chosen = ABILITIES.find((a) => a.id === ability);

  const confirm = () => {
    if (!chosen || !target) return;
    spendAbility(master.id, chosen.id, target.id);
    setMessage(chosen.done(target.name));
    setAbility(null);
    setTargetId(null);
  };

  return (
    <Screen>
      <ScreenHeader onBack={onDone} title="" />

      <Box sx={{ textAlign: "center", mt: -5, mb: 2 }}>
        <Box component={motion.div} animate={{ y: [0, -6, 0] }} transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}>
          <CrownIcon sx={{ fontSize: "4.2rem", color: GOLD }} />
        </Box>
        <Box sx={{ display: "flex", justifyContent: "center", mt: -0.5, mb: 1 }}><PlayerAvatar player={master} size={72} /></Box>
        <Typography component="h1" sx={{ color: HEADING, fontWeight: 900, fontSize: "1.5rem", lineHeight: 1.35 }}>
          {master.name} คือ Game Master!
        </Typography>
        <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.95rem", lineHeight: 1.6 }}>
          ใช้ความสามารถพิเศษได้ {ABILITY_USES_PER_TURN} ครั้งต่อเทิร์น<br />และยังเล่นเก็บเหรียญได้ตามปกติ
        </Typography>
      </Box>

      <Box role="radiogroup" aria-label="ความสามารถพิเศษ" sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}>
        {ABILITIES.map((a) => {
          const selected = ability === a.id;
          return (
            <ButtonBase
              key={a.id} role="radio" aria-checked={selected} disabled={left === 0}
              onClick={() => { setAbility(a.id); setMessage(null); }}
              sx={{
                ...cardSx, p: 2, borderRadius: "22px", gap: 1.75, justifyContent: "flex-start", textAlign: "left",
                border: `2px solid ${selected ? PRIMARY : "rgba(180,155,120,0.18)"}`, opacity: left === 0 ? 0.55 : 1,
              }}
            >
              <Box sx={{ width: 52, height: 52, borderRadius: "16px", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: a.bg, color: a.color, "& svg": { fontSize: 30 } }}>
                {a.icon}
              </Box>
              <Box>
                <Typography sx={{ color: HEADING, fontWeight: 800, fontSize: "1.08rem" }}>{a.name}</Typography>
                <Typography sx={{ color: TEXT, fontWeight: 500, fontSize: "0.9rem" }}>{a.detail}</Typography>
              </Box>
            </ButtonBase>
          );
        })}
      </Box>

      {ability && (
        <Box sx={{ mt: 2 }}>
          <Typography sx={{ color: HEADING, fontWeight: 800, fontSize: "0.95rem", mb: 0.75 }}>ช่วยใคร</Typography>
          <Box role="radiogroup" aria-label="ช่วยใคร" sx={{ display: "grid", gridTemplateColumns: `repeat(${Math.max(inMaze.length, 3)}, 1fr)`, gap: 0.75 }}>
            {inMaze.map((p) => {
              const selected = targetId === p.id;
              return (
                <ButtonBase
                  key={p.id} role="radio" aria-checked={selected} onClick={() => setTargetId(p.id)}
                  sx={{
                    flexDirection: "column", py: 1, px: 0.5, borderRadius: "18px", minWidth: 0,
                    backgroundColor: selected ? `${PRIMARY}14` : "#FFFFFF",
                    border: `2px solid ${selected ? PRIMARY : "rgba(180,155,120,0.22)"}`,
                  }}
                >
                  <PlayerAvatar player={p} size={38} />
                  <Typography noWrap sx={{ color: HEADING, fontWeight: 800, fontSize: "0.82rem", maxWidth: "100%", mt: 0.5 }}>{p.name}</Typography>
                </ButtonBase>
              );
            })}
          </Box>
        </Box>
      )}

      {message && (
        <Typography role="status" sx={{ mt: 2, px: 2, py: 1.5, borderRadius: "18px", textAlign: "center", backgroundColor: `${PRIMARY}14`, color: "#3C634A", fontWeight: 700, fontSize: "0.95rem" }}>
          {message}
        </Typography>
      )}

      <Box sx={{ my: 2, py: 1.5, borderRadius: "22px", textAlign: "center", backgroundColor: "#FFF8E4", border: "1.5px solid #F0D6A0" }}>
        <Typography sx={{ color: GOLD_TEXT, fontWeight: 700, fontSize: "0.9rem" }}>สิทธิ์ที่เหลือในเทิร์นนี้</Typography>
        <Typography sx={{ color: HEADING, fontWeight: 900, fontSize: "1.7rem", lineHeight: 1.3 }}>{left} / {ABILITY_USES_PER_TURN}</Typography>
        {left === 0 && <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.82rem" }}>ได้คืนเมื่อถึงตาของ {master.name} อีกครั้ง</Typography>}
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}>
        {ability && (
          <ActionButton tone="gold" disabled={!target} onClick={confirm}>
            {target ? `ใช้ ${chosen?.name} ช่วย ${target.name}` : "เลือกเพื่อนที่จะช่วย"}
          </ActionButton>
        )}
        <ActionButton onClick={onDone}>กลับหน้าหลัก</ActionButton>
      </Box>
    </Screen>
  );
}
