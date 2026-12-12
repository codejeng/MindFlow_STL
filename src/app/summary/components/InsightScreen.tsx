"use client";

import { useState } from "react";
import { Box, ButtonBase, InputBase, Typography } from "@mui/material";
import DownloadRoundedIcon from "@mui/icons-material/DownloadRounded";
import SpaRoundedIcon from "@mui/icons-material/SpaRounded";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import TrackChangesRoundedIcon from "@mui/icons-material/TrackChangesRounded";
import type { ReactNode } from "react";
import ActionButton from "@/components/common/ActionButton";
import { Screen, ScreenHeader, cardSx, PRIMARY, ACCENT, HEADING, TEXT, MUTED } from "@/components/common/GameUI";
import { useGame, type Player } from "@/context/GameContext";
import { DIMENSIONS, DISCLAIMER, SMALL_GOALS, buildInsight, insightLines, type DimensionId, type DimensionResult, type GrowthPlan } from "@/data/reflection";
import { downloadBlob } from "@/utils/imagePdf";
import { createResultPdf } from "../resultPdf";
import { Split } from "@/components/common/GameFrame";

const MAX_GOAL = 120;

function Section({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <Box sx={{ ...cardSx, mb: 1.5 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
        {icon}
        <Typography component="h2" sx={{ color: HEADING, fontWeight: 800, fontSize: "1.05rem" }}>{title}</Typography>
      </Box>
      {children}
    </Box>
  );
}

function Choice({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <ButtonBase
      role="radio" aria-checked={selected} onClick={onClick}
      sx={{
        px: 1.75, py: 1.1, borderRadius: "16px", justifyContent: "flex-start", textAlign: "left", fontFamily: "inherit",
        fontWeight: 700, fontSize: "0.92rem", lineHeight: 1.5, color: HEADING,
        backgroundColor: selected ? `${PRIMARY}1A` : "#FDFAF5", border: `2px solid ${selected ? PRIMARY : "rgba(180,155,120,0.25)"}`,
        "&:focus-visible": { outline: `3px solid ${PRIMARY}66` },
      }}
    >
      {children}
    </ButtonBase>
  );
}

export default function InsightScreen({ player, results, onBack, onDone }: { player: Player; results: DimensionResult[]; onBack: () => void; onDone: () => void }) {
  const { growthPlans, saveGrowthPlan } = useGame();
  const insight = buildInsight(results);
  const plan = growthPlans[player.id] ?? { focus: insight?.suggestedFocus ?? DIMENSIONS[0].id, goal: "" };
  const [status, setStatus] = useState<"idle" | "working" | "done" | "failed">("idle");

  const update = (next: GrowthPlan) => { saveGrowthPlan(player.id, next); setStatus("idle"); };
  const chooseFocus = (focus: DimensionId) =>
    // A suggested goal belongs to its dimension; one the player typed stays
    update({ focus, goal: SMALL_GOALS[plan.focus].includes(plan.goal) && focus !== plan.focus ? "" : plan.goal });

  const download = async () => {
    setStatus("working");
    try {
      const { blob, filename } = await createResultPdf(player.name, results, { ...plan, goal: plan.goal.trim() });
      downloadBlob(blob, filename);
      setStatus("done");
    } catch (error) {
      console.error("PDF export failed", error);
      setStatus("failed");
    }
  };

  return (
    <Screen>
      <ScreenHeader onBack={onBack} title={<>สรุปการเรียนรู้<br />และก้าวต่อไป</>} subtitle={player.name} />

      <Split align="start" left={<>
        <Section icon={<StarRoundedIcon sx={{ color: "#E8B12F" }} />} title="สิ่งที่ค้นพบ">
          {insight ? (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}>
              {insightLines(insight).map((line) => (
                <Box key={line.title}>
                  <Typography sx={{ color: PRIMARY, fontWeight: 800, fontSize: "0.88rem" }}>{line.title}</Typography>
                  <Typography sx={{ color: HEADING, fontWeight: 600, fontSize: "0.95rem", lineHeight: 1.65 }}>{line.text}</Typography>
                </Box>
            ))}
            </Box>
        ) : <Typography sx={{ color: MUTED, fontWeight: 600 }}>ยังไม่มีคะแนนให้สรุป</Typography>}
        </Section>

        <Section icon={<TrackChangesRoundedIcon sx={{ color: ACCENT }} />} title="สิ่งที่อยากพัฒนาต่อ">
          <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.88rem", lineHeight: 1.6, mb: 1.25 }}>
            {insight?.focusIsLowest ? "ระบบเลือกด้านที่คะแนนน้อยที่สุดไว้ให้ เปลี่ยนได้ตามใจ" : "เลือกด้านที่อยากเริ่มก่อน"}
          </Typography>
          <Box role="radiogroup" aria-label="สิ่งที่อยากพัฒนาต่อ" sx={{ display: "flex", flexDirection: "column", gap: 0.75 }}>
            {DIMENSIONS.map((d) => <Choice key={d.id} selected={plan.focus === d.id} onClick={() => chooseFocus(d.id)}>{d.label}</Choice>)}
          </Box>
        </Section>

      </>} right={<>
        <Section icon={<SpaRoundedIcon sx={{ color: PRIMARY }} />} title="เป้าหมายเล็ก ๆ ในชีวิตจริง">
          <Box role="radiogroup" aria-label="เป้าหมายเล็ก ๆ" sx={{ display: "flex", flexDirection: "column", gap: 0.75 }}>
            {SMALL_GOALS[plan.focus].map((goal) => <Choice key={goal} selected={plan.goal === goal} onClick={() => update({ ...plan, goal })}>{goal}</Choice>)}
          </Box>
          <InputBase
          fullWidth multiline placeholder="หรือเขียนเป้าหมายของตัวเอง" value={SMALL_GOALS[plan.focus].includes(plan.goal) ? "" : plan.goal}
          onChange={(e) => update({ ...plan, goal: e.target.value.replace(/\n/g, " ") })}
          inputProps={{ "aria-label": "เป้าหมายของตัวเอง", maxLength: MAX_GOAL }}
          sx={{ mt: 1, px: 1.75, py: 1.25, borderRadius: "16px", backgroundColor: "#FDFAF5", border: "2px solid rgba(180,155,120,0.35)", fontSize: "1rem", fontWeight: 600, color: HEADING, "&.Mui-focused": { borderColor: PRIMARY } }}
        />
        </Section>

        <Typography sx={{ color: MUTED, fontWeight: 600, fontSize: "0.8rem", lineHeight: 1.65, textAlign: "center", px: 1, my: 2 }}>{DISCLAIMER}</Typography>

        <ActionButton tone="accent" disabled={status === "working"} onClick={download} endIcon={<DownloadRoundedIcon />}>
          {status === "working" ? "กำลังสร้างไฟล์..." : "บันทึกและดาวน์โหลดผล"}
        </ActionButton>
        <Typography role="status" sx={{ minHeight: 26, mt: 0.75, textAlign: "center", fontWeight: 700, fontSize: "0.88rem", color: status === "failed" ? "#B3402E" : PRIMARY }}>
          {status === "done" && "ดาวน์โหลด PDF แล้ว"}
          {status === "failed" && "สร้างไฟล์ไม่สำเร็จ ลองกดอีกครั้ง"}
        </Typography>
        <ActionButton onClick={onDone}>เสร็จแล้ว ปิดผลของฉัน</ActionButton>
      </>} />
    </Screen>
  );
}
