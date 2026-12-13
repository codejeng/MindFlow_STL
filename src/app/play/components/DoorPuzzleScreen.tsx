"use client";

import { useState } from "react";
import { Box, ButtonBase, Typography } from "@mui/material";
import LightbulbRoundedIcon from "@mui/icons-material/LightbulbRounded";
import VisibilityOffRoundedIcon from "@mui/icons-material/VisibilityOffRounded";
import ActionButton from "@/components/common/ActionButton";
import IdentityDoor from "@/components/common/IdentityDoor";
import { useGame, type Player } from "@/context/GameContext";
import { colorOf, symbolName } from "@/data/doorProfile";
import { doorLetter, type DoorGuess } from "@/data/doors";
import { eliminatedDoors } from "@/data/hints";
import DoorDetailDialog from "./DoorDetailDialog";
import HintScreen from "./HintScreen";
import { Screen, ScreenHeader, PlayerAvatar, cardSx, PRIMARY, ACCENT, HEADING, TEXT, MUTED } from "@/components/common/GameUI";
import { Split } from "@/components/common/GameFrame";

interface DoorPuzzleScreenProps {
  player: Player;             // the one guessing
  players: Player[];          // in turn order
  onBack: () => void;
  onSubmit: (guess: DoorGuess) => void;
}

export default function DoorPuzzleScreen({ player, players, onBack, onSubmit }: DoorPuzzleScreenProps) {
  const { doors, hintHistory } = useGame();
  const [guess, setGuess] = useState<DoorGuess>({});
  const [activeId, setActiveId] = useState(player.id);
  const [openId, setOpenId] = useState<string | null>(null);
  const [showHints, setShowHints] = useState(false);

  // The guesser's own door comes first
  const people = [player, ...players.filter((p) => p.id !== player.id)];
  const crossedOut = eliminatedDoors(player.id, hintHistory);
  const myHints = hintHistory.filter((h) => h.playerId === player.id && h.kind === "count");
  const complete = people.every((p) => guess[p.id]);

  const ownerOf = (doorId: string) => people.find((p) => guess[p.id] === doorId);

  const pickDoor = (doorId: string) => {
    const next: DoorGuess = Object.fromEntries(Object.entries(guess).filter(([, id]) => id !== doorId));
    if (guess[activeId] === doorId) {
      setGuess(next); // tapping the same door again clears it
      return;
    }
    next[activeId] = doorId;
    setGuess(next);
    // Move on to whoever still needs a door
    const unmatched = people.find((p) => !next[p.id]);
    if (unmatched) setActiveId(unmatched.id);
  };

  if (showHints) {
    return <HintScreen player={player} guess={guess} guessComplete={complete} onBack={() => setShowHints(false)} />;
  }

  return (
    <Screen>
      <ScreenHeader onBack={onBack} title="ไขปริศนาประตู" />
      <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.95rem", textAlign: "center", mt: -1, mb: 1.5 }}>
        แตะประตูเพื่ออ่านคำอธิบาย แล้วเลือกว่าเป็นของใคร
      </Typography>
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0.75, mb: 1.5, color: ACCENT }}>
        <VisibilityOffRoundedIcon sx={{ fontSize: "1.1rem" }} />
        <Typography sx={{ fontWeight: 700, fontSize: "0.82rem" }}>{player.name} ดูหน้านี้คนเดียว อย่าให้เพื่อนเห็น</Typography>
      </Box>

      <Split left={
        <Box sx={{
        ...cardSx, p: 1.5, display: "grid", gap: 0.5,
        gridTemplateColumns: `repeat(${doors.length === 6 ? 3 : doors.length === 10 ? 5 : 4}, 1fr)`,
        }}>
          {doors.map((door, i) => {
          const owner = ownerOf(door.id);
          const out = crossedOut.includes(door.id);
          const name = symbolName(door.profile);
          return (
            <ButtonBase
              key={door.id}
              disabled={out}
              onClick={() => setOpenId(door.id)}
              aria-haspopup="dialog"
              aria-label={`ประตู ${doorLetter(i)} ${name} สี${colorOf(door.profile.color).label}${owner ? ` เลือกให้ ${owner.name}` : ""}${out ? " ถูกตัดออกแล้ว" : ""}`}
              sx={{
                position: "relative", flexDirection: "column", justifyContent: "flex-start", pt: 1, pb: 0.75, borderRadius: "16px",
                backgroundColor: owner ? `${PRIMARY}16` : "transparent",
                boxShadow: owner ? `inset 0 0 0 2px ${PRIMARY}` : "none",
                opacity: out ? 0.28 : 1, filter: out ? "grayscale(1)" : "none",
                transition: "background 0.15s",
              }}
            >
              <IdentityDoor look={door.profile} width={doors.length === 10 ? 50 : 60} />
              <Typography sx={{ color: HEADING, fontWeight: 900, fontSize: "0.95rem", lineHeight: 1.3, mt: 0.25 }}>{doorLetter(i)}</Typography>
              <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.72rem", lineHeight: 1.3, maxWidth: "100%", overflowWrap: "anywhere" }}>{name}</Typography>
              {owner && (
                <Box sx={{ position: "absolute", top: 4, right: 4, borderRadius: "50%", border: `2px solid ${PRIMARY}`, backgroundColor: "#FFFFFF" }}>
                  <PlayerAvatar player={owner} size={26} />
                </Box>
              )}
            </ButtonBase>
          );
        })}
        </Box>

      } right={<>
        {/* Who the next tapped door is for */}
        <Typography sx={{ color: HEADING, fontWeight: 800, fontSize: "0.95rem", mt: 2, mb: 0.75 }}>เลือกให้กับ</Typography>
        <Box role="radiogroup" aria-label="เลือกให้กับ" sx={{ display: "grid", gridTemplateColumns: `repeat(${people.length}, 1fr)`, gap: 0.75 }}>
          {people.map((p) => {
          const active = p.id === activeId;
          const index = doors.findIndex((d) => d.id === guess[p.id]);
          return (
            <ButtonBase
              key={p.id} role="radio" aria-checked={active}
              onClick={() => setActiveId(p.id)}
              sx={{
                flexDirection: "column", py: 1, px: 0.5, borderRadius: "18px", minWidth: 0,
                backgroundColor: active ? "#FFF5DA" : "#FFFFFF",
                border: `2px solid ${active ? "#E0AE35" : "rgba(180,155,120,0.22)"}`,
              }}
            >
              <PlayerAvatar player={p} size={38} />
              <Typography noWrap sx={{ color: HEADING, fontWeight: 800, fontSize: "0.82rem", maxWidth: "100%", mt: 0.5, lineHeight: 1.35 }}>
                {p.id === player.id ? "ตัวเอง" : p.name}
              </Typography>
              <Typography sx={{ color: index >= 0 ? PRIMARY : MUTED, fontWeight: 800, fontSize: "0.78rem", lineHeight: 1.35 }}>
                {index >= 0 ? `ประตู ${doorLetter(index)}` : "ยังไม่เลือก"}
              </Typography>
            </ButtonBase>
          );
        })}
        </Box>

        {/* Answers already checked, so they can be compared with the next try */}
        {myHints.length > 0 && (
          <Box component="ul" aria-label="คำตอบที่ตรวจแล้ว" sx={{ m: 0, mt: 2, p: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 0.75 }}>
            {myHints.map((hint, i) => (
              <Box component="li" key={i} sx={{ px: 1.75, py: 1.1, borderRadius: "16px", backgroundColor: "#FFF5DA" }}>
                <Typography sx={{ color: "#5E4716", fontWeight: 800, fontSize: "0.92rem", lineHeight: 1.5 }}>{hint.text}</Typography>
                <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.8rem", lineHeight: 1.5 }}>
                  {people.map((p) => `${p.id === player.id ? "ตัวเอง" : p.name} ${doorLetter(doors.findIndex((d) => d.id === hint.guess?.[p.id]))}`).join(" · ")}
                </Typography>
              </Box>
          ))}
          </Box>
      )}

        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25, mt: 2 }}>
          <ActionButton tone="gold" onClick={() => setShowHints(true)} startIcon={<LightbulbRoundedIcon />}>ขอคำใบ้</ActionButton>
          <ActionButton disabled={!complete} onClick={() => onSubmit(guess)}>ยืนยันคำตอบ</ActionButton>
          <Typography sx={{ color: TEXT, fontSize: "0.82rem", fontWeight: 600, textAlign: "center" }}>
            ต้องถูกทุกคนในครั้งเดียว และทายได้ครั้งเดียวต่อเทิร์น
          </Typography>
        </Box>
      </>} />

      {openId && (
        <DoorDetailDialog
          doors={doors}
          doorId={openId}
          crossedOut={crossedOut}
          target={people.find((p) => p.id === activeId) ?? player}
          isSelf={activeId === player.id}
          owner={ownerOf(openId)}
          onMove={setOpenId}
          onPick={() => { pickDoor(openId); setOpenId(null); }}
          onClose={() => setOpenId(null)}
        />
      )}
    </Screen>
  );
}
