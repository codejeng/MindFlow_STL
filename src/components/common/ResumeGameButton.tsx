"use client";

import { useRouter } from "next/navigation";
import { Box } from "@mui/material";
import PlayCircleRoundedIcon from "@mui/icons-material/PlayCircleRounded";
import ActionButton from "@/components/common/ActionButton";
import { useGame } from "@/context/GameContext";
import { useHydrated, usePersistedState } from "@/hooks/usePersistedState";

/** Shown on the home page when a game was left unfinished, e.g. after the browser was closed. */
export default function ResumeGameButton() {
  const router = useRouter();
  const hydrated = useHydrated();
  const { room, players, gamePhase } = useGame();
  const [setupStep] = usePersistedState("setup.step", "room");

  if (!hydrated || !room || (gamePhase === "setup" && setupStep === "room")) return null;

  const route = gamePhase === "setup" ? "/setup"
    : gamePhase === "playing" ? "/play"
    : gamePhase === "finished" ? "/summary"
    : players.some((p) => p.missions.length > 0) ? "/mission" : "/intro";

  return (
    <ActionButton tone="gold" onClick={() => router.push(route)} startIcon={<PlayCircleRoundedIcon />}>
      <Box>
        เล่นเกมต่อ
        {players.length > 0 && (
          <Box component="span" sx={{ display: "block", fontSize: "0.82rem", fontWeight: 600 }}>{players.map((p) => p.name).join(", ")}</Box>
        )}
      </Box>
    </ActionButton>
  );
}
