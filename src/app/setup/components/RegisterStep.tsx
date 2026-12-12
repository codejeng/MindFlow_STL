"use client";

import Image from "next/image";
import { Box, ButtonBase, InputBase, Typography } from "@mui/material";
import { motion, AnimatePresence } from "framer-motion";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import { CHARACTERS } from "@/context/GameContext";
import { TRAITS, type TraitId } from "@/data/doors";
import { Split } from "@/components/common/GameFrame";
import {
  SetupShell, StepHeader, ActionButton, FieldLabel, ProgressDots, cardSx, fieldSx,
  PRIMARY, ACCENT, HEADING, TEXT, MUTED, FIELD, BORDER,
} from "./SetupUI";

export interface PlayerDraft {
  name: string;
  characterId: string;
  traits: TraitId[];
  otherTrait: string;
}

interface RegisterStepProps {
  index: number;
  total: number;
  draft: PlayerDraft;
  usedCharacterIds: string[];
  usedNames: string[];
  onChange: (patch: Partial<PlayerDraft>) => void;
  onBack: () => void;
  onNext: () => void;
}

export default function RegisterStep({
  index, total, draft, usedCharacterIds, usedNames, onChange, onBack, onNext,
}: RegisterStepProps) {
  const trimmed = draft.name.trim();
  const nameTaken = usedNames.some((n) => n.toLowerCase() === trimmed.toLowerCase());
  const needsOther = draft.traits.includes("other") && draft.otherTrait.trim().length === 0;
  const canNext = trimmed.length > 0 && !nameTaken && draft.traits.length > 0 && !needsOther;

  const toggleTrait = (id: TraitId) => {
    onChange({
      traits: draft.traits.includes(id) ? draft.traits.filter((t) => t !== id) : [...draft.traits, id],
    });
  };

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

      <Split align="start" left={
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

      } right={
        <Box component={motion.div} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }} sx={cardSx}>
          <Typography sx={{ color: HEADING, fontWeight: 800, fontSize: "1.02rem" }}>
            แบบสอบถามเกี่ยวกับตัวคุณ
          </Typography>
          <Typography sx={{ color: MUTED, fontSize: "0.8rem", mb: 2 }}>
            (ใช้สร้างประตูประจำตัว)
          </Typography>
          <Typography sx={{ color: TEXT, fontWeight: 700, fontSize: "0.88rem", mb: 1.25 }}>
            ลักษณะที่โดดเด่นของฉัน (เลือกได้หลายข้อ)
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            {TRAITS.map((t) => {
            const checked = draft.traits.includes(t.id);
            return (
              <ButtonBase
                key={t.id}
                onClick={() => toggleTrait(t.id)}
                role="checkbox"
                aria-checked={checked}
                sx={{
                  width: "100%", justifyContent: "flex-start", gap: 1.5,
                  py: 1.2, px: 1.5, borderRadius: "14px", fontFamily: "inherit",
                  backgroundColor: checked ? `${PRIMARY}0C` : FIELD,
                  border: `2px solid ${checked ? PRIMARY : BORDER}`,
                  transition: "all 0.18s",
                }}
              >
                <Box sx={{
                  width: 22, height: 22, borderRadius: "7px", flexShrink: 0,
                  border: `2px solid ${checked ? PRIMARY : "#CDBFAB"}`,
                  backgroundColor: checked ? PRIMARY : "#FFFFFF",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "all 0.18s",
                }}>
                  {checked && <CheckRoundedIcon sx={{ fontSize: 16, color: "#FFF" }} />}
                </Box>
                <Typography sx={{ color: checked ? PRIMARY : HEADING, fontWeight: checked ? 700 : 500, fontSize: "0.95rem", textAlign: "left" }}>
                  {t.label}
                </Typography>
              </ButtonBase>
            );
          })}
          </Box>

          <AnimatePresence>
            {draft.traits.includes("other") && (
              <Box
              component={motion.div}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              sx={{ overflow: "hidden" }}
            >
                <Box sx={{ ...fieldSx, mt: 1.25 }}>
                  <InputBase
                  fullWidth
                  value={draft.otherTrait}
                  onChange={(e) => onChange({ otherTrait: e.target.value })}
                  placeholder="บอกลักษณะของคุณ"
                  inputProps={{ maxLength: 40, "aria-label": "ลักษณะอื่น ๆ" }}
                  sx={{ fontSize: "0.95rem", color: HEADING }}
                />
                </Box>
              </Box>
          )}
          </AnimatePresence>
        </Box>
      } />
    </SetupShell>
  );
}
