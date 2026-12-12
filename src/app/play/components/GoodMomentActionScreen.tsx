import { Button } from "@mui/material";
import Image from "next/image";
import type { Player } from "@/context/GameContext";
import CardBackScreen from "./CardBackScreen";

interface Props {
  currentPlayer: Player;
  onDone: () => void;
  onBack: () => void;
}

export default function GoodMomentActionScreen({ currentPlayer, onDone, onBack }: Props) {
  return (
    <CardBackScreen
      title="ช่วงเวลาดีๆ" image="/deck-icons/good-moment-cover.png"
      playerName={currentPlayer.name} cardName="Good Moments" cardColor="#2B9395"
      instruction="และแบ่งปันเรื่องราวให้ทุกคนฟัง" onBack={onBack}
    >
      <Button variant="contained" fullWidth size="large" onClick={onDone}
        sx={{
          mt: 1, py: 2, borderRadius: 4, fontWeight: 800, fontSize: "1.05rem", textTransform: "none",
          background: `linear-gradient(135deg, #5A7A65, #7AA880)`,
          boxShadow: `0 8px 24px rgba(90,122,101,0.35)`,
          color: "white"
        }}>
        รับเหรียญหัวใจ 1 เหรียญ
        <Image src="/images/heart-token.png" alt="Heart Token" width={24} height={24} style={{ marginLeft: 8 }} />
      </Button>
    </CardBackScreen>
  );
}
