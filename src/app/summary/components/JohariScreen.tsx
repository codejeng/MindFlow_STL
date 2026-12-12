"use client";

import { Box, Typography } from "@mui/material";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import ActionButton from "@/components/common/ActionButton";
import { Screen, ScreenHeader, cardSx, HEADING, TEXT, MUTED } from "@/components/common/GameUI";
import type { Player } from "@/context/GameContext";
import { JOHARI_AREAS, areaText, dimensionOf, type DimensionResult } from "@/data/reflection";
import { AREA_LOOK } from "./areaLook";
import { Split } from "@/components/common/GameFrame";

export default function JohariScreen({ player, results, onBack, onNext }: { player: Player; results: DimensionResult[]; onBack: () => void; onNext: () => void }) {
  return (
    <Screen>
      <ScreenHeader onBack={onBack} title={<>Johari Window<br />ของคุณ</>} subtitle={player.name} />

      <Split left={
        <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1, mb: 2 }}>
          {JOHARI_AREAS.map((area) => {
          const { icon: Icon, color, bg } = AREA_LOOK[area.id];
          const inside = results.filter((r) => r.area === area.id);
          return (
            <Box key={area.id} data-area={area.id} sx={{ p: 1.5, borderRadius: "22px", backgroundColor: bg, textAlign: "center", border: `2px solid ${inside.length > 0 ? color : "transparent"}` }}>
              <Icon sx={{ color, fontSize: "2rem" }} />
              <Typography component="h2" sx={{ color: HEADING, fontWeight: 900, fontSize: "1rem", lineHeight: 1.35 }}>{area.title}</Typography>
              <Typography sx={{ color: TEXT, fontWeight: 700, fontSize: "0.76rem" }}>({area.english})</Typography>
              <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.82rem", lineHeight: 1.5, mt: 0.5 }}>{area.meaning}</Typography>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5, mt: 1 }}>
                {inside.map((r) => (
                  <Typography key={r.dimension} sx={{ px: 0.75, py: 0.5, borderRadius: "10px", backgroundColor: "#FFFFFF", color: HEADING, fontWeight: 800, fontSize: "0.8rem", lineHeight: 1.4 }}>
                    {dimensionOf(r.dimension).short}
                  </Typography>
                ))}
              </Box>
            </Box>
          );
        })}
        </Box>

      } right={<>
        <Box sx={{ ...cardSx, mb: 2.5, display: "flex", flexDirection: "column", gap: 1.75 }}>
          {results.map((r) => {
          const look = r.area && AREA_LOOK[r.area];
          return (
            <Box key={r.dimension}>
              <Typography sx={{ color: HEADING, fontWeight: 800, fontSize: "0.96rem", lineHeight: 1.45 }}>{dimensionOf(r.dimension).label}</Typography>
              <Typography sx={{ color: look ? look.color : MUTED, fontWeight: 800, fontSize: "0.84rem", lineHeight: 1.6 }}>{r.area ? areaText(r.area).title : "ยังจัดพื้นที่ไม่ได้"}</Typography>
              <Typography sx={{ color: TEXT, fontWeight: 500, fontSize: "0.9rem", lineHeight: 1.65 }}>
                {r.area ? areaText(r.area).advice : "ต้องมีคะแนนทั้งจากตัวเองและจากเพื่อนจึงจะเทียบกันได้"}
              </Typography>
            </Box>
          );
        })}
        </Box>
        <ActionButton onClick={onNext} endIcon={<ChevronRightRoundedIcon />}>สรุปและก้าวต่อไป</ActionButton>
      </>} />
    </Screen>
  );
}
