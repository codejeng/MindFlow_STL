import { Box, Button } from "@mui/material";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import type { Player } from "@/context/GameContext";
import CardBackScreen from "./CardBackScreen";

interface Props {
  currentPlayer: Player;
  onResult: (success: boolean) => void;
  onBack: () => void;
}

export default function ChallengeMomentActionScreen({ currentPlayer, onResult, onBack }: Props) {
  return (
    <CardBackScreen
      title="ช่วงเวลาท้าทาย" image="/deck-icons/challenging-moment-cover.png"
      playerName={currentPlayer.name} cardName="Challenge" cardColor="#CF6B3E"
      instruction="และทำภารกิจให้สำเร็จ!" onBack={onBack}
    >
      <Box sx={{ display: "flex", gap: 2, width: "100%", mt: 1 }}>
        <Button variant="outlined" fullWidth size="large" onClick={() => onResult(false)}
          sx={{
            py: 1.5, borderRadius: 4, fontWeight: 800, fontSize: "1rem", textTransform: "none",
            borderColor: "#EF4444", color: "#EF4444",
            borderWidth: 2,
            "&:hover": { borderWidth: 2, backgroundColor: "#FEF2F2" }
          }}>
          <CancelRoundedIcon sx={{ mr: 1 }} />
          ไม่สำเร็จ
        </Button>
        <Button variant="contained" fullWidth size="large" onClick={() => onResult(true)}
          sx={{
            py: 1.5, borderRadius: 4, fontWeight: 800, fontSize: "1rem", textTransform: "none",
            background: `linear-gradient(135deg, #10B981, #059669)`,
            boxShadow: `0 8px 20px rgba(16,185,129,0.35)`,
            color: "white"
          }}>
          <CheckCircleRoundedIcon sx={{ mr: 1 }} />
          สำเร็จ!
        </Button>
      </Box>
    </CardBackScreen>
  );
}
