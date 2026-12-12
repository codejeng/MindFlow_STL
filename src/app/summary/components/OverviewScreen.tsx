"use client";

import { Box } from "@mui/material";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import ActionButton from "@/components/common/ActionButton";
import { Screen, ScreenHeader, cardSx } from "@/components/common/GameUI";
import type { Player } from "@/context/GameContext";
import type { DimensionResult } from "@/data/reflection";
import RadarChart, { Legend, ScoreBars } from "./RadarChart";

export default function OverviewScreen({ player, results, onBack, onNext }: { player: Player; results: DimensionResult[]; onBack: () => void; onNext: () => void }) {
  return (
    <Screen>
      <ScreenHeader onBack={onBack} title="ภาพรวมคะแนนของคุณ" subtitle={player.name} />
      <Box sx={{ ...cardSx, mb: 2 }}>
        <RadarChart results={results} />
        <Legend />
      </Box>
      <Box sx={{ ...cardSx, mb: 2.5 }}><ScoreBars results={results} /></Box>
      <ActionButton onClick={onNext} endIcon={<ChevronRightRoundedIcon />}>ดู Johari Window</ActionButton>
    </Screen>
  );
}
