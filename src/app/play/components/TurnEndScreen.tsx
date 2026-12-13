"use client";

import { Box, Typography } from "@mui/material";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import ActionButton from "@/components/common/ActionButton";
import { isGameMaster, type Player } from "@/context/GameContext";
import { Screen, PlayerAvatar, cardSx, PRIMARY, HEADING, TEXT } from "@/components/common/GameUI";

/** What to do with the coins on the board after this turn. */
export interface CoinNote { text: string; gain: boolean }

interface TurnEndScreenProps {
  player: Player;   // passed in, so the screen keeps its owner while it fades out after the turn moves on
  coinNote: CoinNote | null;
  onNext: () => void;
}

export default function TurnEndScreen({ player, coinNote, onNext }: TurnEndScreenProps) {
  return (
    <Screen>
      <Box sx={{ ...cardSx, textAlign: "center" }}>
        <Box sx={{ position: "relative", width: "fit-content", mx: "auto", mb: 1.5 }}>
          <PlayerAvatar player={player} size={96} />
          <CheckCircleRoundedIcon sx={{ position: "absolute", right: -6, bottom: -4, color: PRIMARY, fontSize: "2.1rem", backgroundColor: "#FFFFFF", borderRadius: "50%" }} />
        </Box>
        <Typography component="h1" sx={{ color: HEADING, fontWeight: 900, fontSize: "1.35rem", lineHeight: 1.4 }}>
          {player.name} เล่นการ์ดแล้ว
        </Typography>
        {!isGameMaster(player) && (
          <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.95rem", lineHeight: 1.6 }}>
            อย่าลืมเช็กการ์ดภารกิจของคุณ
          </Typography>
        )}

        {coinNote && (
          <Typography sx={{
            mt: 2, p: 1.75, borderRadius: "18px", fontWeight: 800, fontSize: "1.02rem", lineHeight: 1.5,
            color: coinNote.gain ? PRIMARY : "#B23F3F", backgroundColor: coinNote.gain ? "#E6F5EC" : "#FCE8E8",
          }}>
            {coinNote.text}
          </Typography>
        )}

        <ActionButton onClick={onNext} sx={{ mt: 2.5 }}>จบเทิร์น</ActionButton>
      </Box>
    </Screen>
  );
}
