"use client";

import Image from "next/image";
import { Box, ButtonBase, InputBase, Typography } from "@mui/material";
import { motion } from "framer-motion";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import { CHARACTERS } from "@/context/GameContext";
import { PAGE_READY, type DoorAnswers } from "@/data/doorProfile";
import DoorQuestions, { QUESTION_PAGES } from "./DoorQuestions";
import {
  SetupShell, StepHeader, ActionButton, FieldLabel, ProgressDots, cardSx, fieldSx,
  PRIMARY, ACCENT, HEADING, FIELD, BORDER,
} from "./SetupUI";

export interface PlayerDraft {
  name: string;
  characterId: string;
  answers: DoorAnswers;
}

/** Page 0 asks who is playing; the rest are the door questions. */
export const REGISTER_PAGES = 1 + QUESTION_PAGES.length;

interface RegisterStepProps {
  index: number;
  total: number;
  page: number;
  draft: PlayerDraft;
  usedCharacterIds: string[];
  usedNames: string[];
  onChange: (patch: Partial<PlayerDraft>) => void;
  onBack: () => void;
  onNext: () => void;
}

export default function RegisterStep({
  index, total, page, draft, usedCharacterIds, usedNames, onChange, onBack, onNext,
}: RegisterStepProps) {
  const trimmed = draft.name.trim();
  const nameTaken = usedNames.some((n) => n.toLowerCase() === trimmed.toLowerCase());
  const canNext = page === 0 ? trimmed.length > 0 && !nameTaken : PAGE_READY[page - 1](draft.answers);

  if (page > 0) {
    const { title, range } = QUESTION_PAGES[page - 1];
    return (
      <SetupShell onBack={onBack} action={
        <ActionButton onClick={onNext} disabled={!canNext}>{page === REGISTER_PAGES - 1 ? "ดูประตูของฉัน" : "ถัดไป"}</ActionButton>
      }>
        <StepHeader label="Door Profile" title={title} subtitle={`${trimmed} · ${range} จาก 9`} />
        <Box role="progressbar" aria-label="ความคืบหน้าแบบสำรวจ" aria-valuemin={0} aria-valuemax={QUESTION_PAGES.length} aria-valuenow={page}
          sx={{ display: "flex", gap: 0.75, mt: -1.5, mb: 2.5 }}>
          {QUESTION_PAGES.map((q, i) => <Box key={q.title} sx={{ flex: 1, height: 7, borderRadius: "4px", backgroundColor: i < page ? PRIMARY : "rgba(180,155,120,0.3)" }} />)}
        </Box>
        <DoorQuestions page={page - 1} answers={draft.answers} onChange={(patch) => onChange({ answers: { ...draft.answers, ...patch } })} />
      </SetupShell>
    );
  }

  return (
    <SetupShell
      onBack={onBack}
      action={<ActionButton onClick={onNext} disabled={!canNext}>ถัดไป</ActionButton>}
    >
      <StepHeader
        label="3. Player Registration"
        icon={<PersonRoundedIcon />}
        title="ลงทะเบียนผู้เล่น"
        subtitle={`ผู้เล่นคนที่ ${index + 1} / ${total}`}
      />
      <Box sx={{ mt: -1.5, mb: 3 }}>
        <ProgressDots total={total} current={index} />
      </Box>

      <Box component={motion.div} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 }} sx={{ ...cardSx, mb: 2.5 }}>
        <FieldLabel>ชื่อเล่น</FieldLabel>
        <Box sx={{ ...fieldSx, mb: nameTaken ? 0.75 : 2.75, borderColor: nameTaken ? ACCENT : BORDER }}>
          <InputBase
          fullWidth
          autoFocus
          value={draft.name}
          onChange={(e) => onChange({ name: e.target.value })}
          placeholder="เช่น น้ำ"
          inputProps={{ maxLength: 20, "aria-label": "ชื่อเล่น" }}
          sx={{ fontSize: "1rem", fontWeight: 600, color: HEADING }}
        />
        </Box>
        {nameTaken && (
          <Typography sx={{ color: ACCENT, fontWeight: 600, fontSize: "0.8rem", mb: 2.25, pl: 0.5 }}>
            มีผู้เล่นใช้ชื่อนี้แล้ว ลองใช้ชื่ออื่นนะ
          </Typography>
      )}

        <FieldLabel>ตัวละคร</FieldLabel>
        <Box sx={{ display: "flex", gap: 1 }}>
          {CHARACTERS.map((c) => {
          const selected = draft.characterId === c.id;
          const taken = usedCharacterIds.includes(c.id);
          return (
            <ButtonBase
              key={c.id}
              disabled={taken}
              onClick={() => onChange({ characterId: c.id })}
              aria-label={`ตัวละคร ${c.name}`}
              aria-pressed={selected}
              sx={{
                flex: 1, aspectRatio: "1 / 1.1", borderRadius: "14px", position: "relative",
                backgroundColor: selected ? `${c.baseColor}18` : FIELD,
                border: `2px solid ${selected ? c.baseColor : BORDER}`,
                boxShadow: selected ? `0 3px 12px ${c.baseColor}40` : "none",
                opacity: taken ? 0.35 : 1,
                transition: "all 0.18s",
              }}
            >
              <Box sx={{ position: "absolute", inset: 4 }}>
                <Image src={c.image} alt="" fill sizes="64px" style={{ objectFit: "contain" }} />
              </Box>
              {selected && (
                <Box sx={{
                  position: "absolute", top: 3, right: 3, width: 16, height: 16, borderRadius: "50%",
                  backgroundColor: c.baseColor, display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <CheckRoundedIcon sx={{ fontSize: "0.65rem", color: "#FFF" }} />
                </Box>
              )}
            </ButtonBase>
          );
        })}
        </Box>
      </Box>

    </SetupShell>
  );
}
