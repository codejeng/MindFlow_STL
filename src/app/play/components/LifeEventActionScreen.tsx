import { Button } from "@mui/material";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import type { Player } from "@/context/GameContext";
import CardBackScreen from "./CardBackScreen";

interface Props {
  currentPlayer: Player;
  onDone: () => void;
  onBack: () => void;
}

export default function LifeEventActionScreen({ currentPlayer, onDone, onBack }: Props) {
  return (
    <CardBackScreen
      title="เหตุการณ์ชีวิต" image="/deck-icons/life-event-cover.png"
      playerName={currentPlayer.name} cardName="Life Event" cardColor="#2A7F9A"
      instruction="อ่านคำถามบนการ์ด แล้วตอบให้ทุกคนฟัง" onBack={onBack}
    >
      <Button variant="contained" fullWidth size="large" onClick={onDone} startIcon={<CheckCircleRoundedIcon />}
        sx={{
          mt: 1, py: 2, borderRadius: 4, fontWeight: 800, fontSize: "1.05rem", textTransform: "none",
          background: "linear-gradient(135deg, #2A7F9A, #4BA3BE)",
          boxShadow: "0 8px 24px rgba(59,154,184,0.35)",
          color: "white"
        }}>
        ตอบคำถามแล้ว
      </Button>
    </CardBackScreen>
  );
}
