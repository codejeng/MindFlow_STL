"use client";

import { Box, Typography } from "@mui/material";
import ActionButton from "@/components/common/ActionButton";
import { Screen, ScreenHeader, cardSx, HEADING, TEXT } from "@/components/common/GameUI";
import { JOHARI_AREAS, dimensionOf, type GroupDimension } from "@/data/reflection";
import { AREA_LOOK } from "./areaLook";
import RadarChart, { Legend, ScoreBars } from "./RadarChart";
import { Split } from "@/components/common/GameFrame";

export default function GroupScreen({ results, playerCount, onBack }: { results: GroupDimension[]; playerCount: number; onBack: () => void }) {
  return (
    <Screen>
      <ScreenHeader onBack={onBack} title="ภาพรวมกลุ่ม" subtitle={`ค่าเฉลี่ยของผู้เล่น ${playerCount} คน`} />
      <Split align="start" left={<>
        <Box sx={{ ...cardSx, mb: 2 }}>
          <RadarChart results={results} />
          <Legend />
        </Box>
        <Box sx={{ ...cardSx, mb: 2 }}><ScoreBars results={results} /></Box>
      </>} right={<>

        <Box sx={{ ...cardSx, mb: 2.5 }}>
          <Typography component="h2" sx={{ color: HEADING, fontWeight: 800, fontSize: "1.05rem" }}>Johari Window ของกลุ่ม</Typography>
          <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.88rem", mb: 1.5 }}>จำนวนคนในแต่ละพื้นที่</Typography>
          <Box component="table" sx={{ width: "100%", borderCollapse: "separate", borderSpacing: "0 6px", tableLayout: "fixed" }}>
            <thead>
              <tr>
                <Box component="th" sx={{ width: "32%" }}><Box component="span" sx={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>มิติ</Box></Box>
                {JOHARI_AREAS.map((area) => {
                const { icon: Icon, color } = AREA_LOOK[area.id];
                return (
                  <Box component="th" key={area.id} scope="col" sx={{ fontWeight: 700, fontSize: "0.74rem", color: HEADING, verticalAlign: "bottom", pb: 0.5 }}>
                    <Icon sx={{ color, display: "block", mx: "auto", fontSize: "1.3rem" }} />{area.title.replace("พื้นที่", "")}
                  </Box>
                );
              })}
              </tr>
            </thead>
            <tbody>
              {results.map((r) => (
                <tr key={r.dimension}>
                  <Box component="th" scope="row" sx={{ textAlign: "left", fontWeight: 700, fontSize: "0.82rem", lineHeight: 1.4, color: HEADING, pr: 0.5 }}>{dimensionOf(r.dimension).short}</Box>
                  {JOHARI_AREAS.map((area) => (
                    <Box component="td" key={area.id} sx={{ textAlign: "center", p: 0.4 }}>
                      <Box sx={{ py: 0.75, borderRadius: "12px", backgroundColor: r.areas[area.id] ? AREA_LOOK[area.id].bg : "#FAF6EF", color: r.areas[area.id] ? HEADING : "#B5A792", fontWeight: 800 }}>{r.areas[area.id]}</Box>
                    </Box>
                ))}
                </tr>
            ))}
            </tbody>
          </Box>
        </Box>
        <ActionButton onClick={onBack}>กลับหน้าผลลัพธ์</ActionButton>
      </>} />
    </Screen>
  );
}
