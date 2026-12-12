"use client";

import { useState, type ReactNode } from "react";
import { Box, Button, ButtonBase, Typography } from "@mui/material";
import HistoryRoundedIcon from "@mui/icons-material/HistoryRounded";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import SignpostRoundedIcon from "@mui/icons-material/SignpostRounded";
import StyleRoundedIcon from "@mui/icons-material/StyleRounded";
import ActionButton from "@/components/common/ActionButton";
import { isGameMaster, useGame, type Player } from "@/context/GameContext";
import { ABILITY_USES_PER_ROUND, ASSIST_POINTS, hasTurnLeft, type AbilityId } from "@/data/finalPhase";
import AbilityHistory from "./AbilityHistory";
import { Screen, ScreenHeader, PlayerAvatar, CrownIcon, cardSx, PRIMARY, GOLD, GOLD_TEXT, HEADING, TEXT, MUTED } from "@/components/common/GameUI";

const ABILITIES: { id: AbilityId; name: string; detail: string; icon: ReactNode; bg: string; color: string; done: (name: string) => string }[] = [
  {
    id: "path", name: "Path Control", detail: "ควบคุมหรือเปลี่ยนเส้นทางบนกระดาน",
    icon: <SignpostRoundedIcon />, bg: "#FFF1DC", color: "#C8843F",
    done: (name) => `เปลี่ยนเส้นทางบนกระดานเพื่อช่วย ${name} ได้เลย`,
  },
  {
    id: "card", name: "Card Control", detail: "เลือกหรือเปลี่ยนการ์ดตามกติกา",
    icon: <StyleRoundedIcon />, bg: "#E2F4EE", color: "#3F9C90",
    done: (name) => `เลือกหรือเปลี่ยนการ์ดให้ ${name} ได้เลย`,
  },
];

interface GameMasterScreenProps {
  masterId: string;
  players: Player[];          // in turn order
  currentIndex: number;       // whose turn it is
  turnsLeft: number;
  onSelectMaster: (playerId: string) => void;
  onDone: () => void;
}

export default function GameMasterScreen({ masterId, players, currentIndex, turnsLeft, onSelectMaster, onDone }: GameMasterScreenProps) {
  const { spendAbility, abilityHistory } = useGame();
  const [ability, setAbility] = useState<AbilityId | null>(null);
  const [targetId, setTargetId] = useState<string | null>(null);
  const [used, setUsed] = useState<{ text: string; name: string } | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  const masters = players.filter(isGameMaster);
  const master = masters.find((p) => p.id === masterId) ?? masters[0];
  if (!master) return null;

  const left = master.abilityUsesLeft;
  const friends = players
    .map((p, i) => ({ player: p, canHelp: hasTurnLeft((i - currentIndex + players.length) % players.length, turnsLeft) }))
    .filter((f) => !isGameMaster(f.player));
  const target = friends.find((f) => f.player.id === targetId)?.player;
  const chosen = ABILITIES.find((a) => a.id === ability);
  const myHistory = abilityHistory.filter((r) => r.playerId === master.id);

  const reset = () => { setAbility(null); setTargetId(null); };

  const confirm = () => {
    if (!chosen || !target) return;
    spendAbility(master.id, chosen.id, target.id);
    setUsed({ text: chosen.done(target.name), name: target.name });
    reset();
  };

  return (
    <Screen>
      <ScreenHeader
        onBack={onDone}
        title={<><CrownIcon sx={{ fontSize: "2.4rem", color: GOLD, display: "block", mx: "auto", mb: -0.5 }} /><Box component="span" sx={{ whiteSpace: "nowrap", fontSize: "1.3rem" }}>Game Master Control</Box></>}
      />

      {/* Who is acting. With one Game Master this is just a name plate. */}
      <Box role="radiogroup" aria-label="Game Master" sx={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 0.75, mb: 1.5 }}>
        {masters.map((m) => {
          const active = m.id === master.id;
          return (
            <ButtonBase
              key={m.id} role="radio" aria-checked={active}
              onClick={() => { onSelectMaster(m.id); reset(); setUsed(null); }}
              sx={{
                gap: 0.75, pl: 0.6, pr: 1.5, py: 0.5, borderRadius: "20px", maxWidth: "100%",
                backgroundColor: active ? "#FFF5DA" : "#FFFFFF", border: `2px solid ${active ? "#E0AE35" : "rgba(180,155,120,0.22)"}`,
              }}
            >
              <PlayerAvatar player={m} size={30} />
              <Typography noWrap sx={{ color: HEADING, fontWeight: 800, fontSize: "0.9rem" }}>{m.name}</Typography>
            </ButtonBase>
          );
        })}
      </Box>

      <Box sx={{ ...cardSx, p: 2, display: "flex", alignItems: "center", gap: 2, mb: 1.5 }}>
        <Typography sx={{ flex: 1, color: TEXT, fontWeight: 600, fontSize: "0.92rem", lineHeight: 1.6 }}>
          เลือกความสามารถเพื่อช่วยเพื่อน<br />(ใช้ได้ {ABILITY_USES_PER_ROUND} ครั้งต่อรอบ)
        </Typography>
        <Box sx={{ px: 2, py: 0.75, borderRadius: "16px", textAlign: "center", backgroundColor: "#FFF8E4", border: "1.5px solid #F0D6A0" }}>
          <Typography sx={{ color: GOLD_TEXT, fontWeight: 700, fontSize: "0.75rem" }}>ครั้งที่เหลือ</Typography>
          <Typography sx={{ color: HEADING, fontWeight: 900, fontSize: "1.35rem", lineHeight: 1.2, whiteSpace: "nowrap" }}>{left} / {ABILITY_USES_PER_ROUND}</Typography>
        </Box>
      </Box>

      <Box role="radiogroup" aria-label="ความสามารถพิเศษ" sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1.25 }}>
        {ABILITIES.map((a) => {
          const selected = ability === a.id;
          return (
            <ButtonBase
              key={a.id} role="radio" aria-checked={selected} disabled={left === 0}
              onClick={() => { setAbility(a.id); setUsed(null); }}
              sx={{
                ...cardSx, p: 1.75, borderRadius: "24px", flexDirection: "column", justifyContent: "flex-start", textAlign: "center",
                backgroundColor: a.bg, border: `2.5px solid ${selected ? PRIMARY : "transparent"}`, opacity: left === 0 ? 0.55 : 1,
              }}
            >
              <Box sx={{ color: a.color, lineHeight: 0, "& svg": { fontSize: 54 } }}>{a.icon}</Box>
              <Typography sx={{ color: HEADING, fontWeight: 800, fontSize: "1.05rem", mt: 0.5 }}>{a.name}</Typography>
              <Typography sx={{ flex: 1, color: TEXT, fontWeight: 500, fontSize: "0.84rem", lineHeight: 1.5, mb: 1.25 }}>{a.detail}</Typography>
              <Typography component="span" sx={{
                width: "100%", py: 0.75, borderRadius: "14px", fontWeight: 800, fontSize: "0.92rem",
                color: selected ? "#FFFFFF" : GOLD_TEXT, background: selected ? PRIMARY : "linear-gradient(135deg, #F8DC86, #EEC04B)",
              }}>
                {selected ? "เลือกแล้ว" : "ใช้งาน"}
              </Typography>
            </ButtonBase>
          );
        })}
      </Box>

      {left === 0 && (
        <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.85rem", textAlign: "center", mt: 1.25 }}>
          {turnsLeft > players.length ? "ใช้ครบแล้ว จะได้สิทธิ์ใหม่เมื่อขึ้นรอบถัดไป" : "ใช้ครบแล้ว และนี่คือรอบสุดท้าย"}
        </Typography>
      )}

      {ability && (
        <Box sx={{ mt: 2 }}>
          <Typography sx={{ color: HEADING, fontWeight: 800, fontSize: "0.95rem", mb: 0.75 }}>ช่วยใคร</Typography>
          <Box role="radiogroup" aria-label="ช่วยใคร" sx={{ display: "grid", gridTemplateColumns: `repeat(${Math.max(friends.length, 3)}, 1fr)`, gap: 0.75 }}>
            {friends.map(({ player: p, canHelp }) => {
              const selected = targetId === p.id;
              return (
                <ButtonBase
                  key={p.id} role="radio" aria-checked={selected} disabled={!canHelp} onClick={() => setTargetId(p.id)}
                  sx={{
                    flexDirection: "column", py: 1, px: 0.5, borderRadius: "18px", minWidth: 0, opacity: canHelp ? 1 : 0.5,
                    backgroundColor: selected ? `${PRIMARY}14` : "#FFFFFF",
                    border: `2px solid ${selected ? PRIMARY : "rgba(180,155,120,0.22)"}`,
                  }}
                >
                  <PlayerAvatar player={p} size={38} />
                  <Typography noWrap sx={{ color: HEADING, fontWeight: 800, fontSize: "0.82rem", maxWidth: "100%", mt: 0.5 }}>{p.name}</Typography>
                  {!canHelp && <Typography sx={{ color: MUTED, fontWeight: 700, fontSize: "0.7rem" }}>หมดตาแล้ว</Typography>}
                </ButtonBase>
              );
            })}
          </Box>
        </Box>
      )}

      {used && (
        <Box role="status" sx={{ mt: 2, px: 2, py: 1.5, borderRadius: "18px", textAlign: "center", backgroundColor: `${PRIMARY}14` }}>
          <Typography sx={{ color: "#3C634A", fontWeight: 800, fontSize: "0.98rem", lineHeight: 1.6 }}>{used.text}</Typography>
          <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.84rem", lineHeight: 1.6 }}>
            รู้ผลเมื่อจบตาของ {used.name}: ออกได้ +{ASSIST_POINTS.helped} ยังไม่ออก +{ASSIST_POINTS.stayed}
          </Typography>
        </Box>
      )}

      <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25, mt: 2 }}>
        {ability && (
          <ActionButton tone="gold" disabled={!target} onClick={confirm}>
            {target ? `ใช้ ${chosen?.name} ช่วย ${target.name}` : "เลือกเพื่อนที่จะช่วย"}
          </ActionButton>
        )}
        <ActionButton onClick={onDone}>กลับหน้าหลัก</ActionButton>
        <Button
          onClick={() => setShowHistory(!showHistory)} aria-expanded={showHistory}
          startIcon={<HistoryRoundedIcon />}
          endIcon={<ExpandMoreRoundedIcon sx={{ transform: showHistory ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />}
          sx={{ color: TEXT, fontWeight: 700, textTransform: "none", borderRadius: "14px", py: 1 }}
        >
          ประวัติการใช้ความสามารถ
        </Button>
      </Box>
      {showHistory && (
        <Box sx={{ ...cardSx, mt: 0.5 }}>
          {myHistory.length > 0
            ? <AbilityHistory records={myHistory} players={players} />
            : <Typography sx={{ color: MUTED, fontWeight: 600, fontSize: "0.9rem", textAlign: "center" }}>{master.name} ยังไม่ได้ใช้ความสามารถ</Typography>}
        </Box>
      )}
    </Screen>
  );
}
