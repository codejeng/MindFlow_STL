"use client";

import { useState, type ReactNode } from "react";
import { Box, Button, ButtonBase, InputBase, Typography } from "@mui/material";
import type { SvgIconComponent } from "@mui/icons-material";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import IdentityDoor from "@/components/common/IdentityDoor";
import { SIDEWAYS, Split } from "@/components/common/GameFrame";
import { APPROACH_ICONS, ITEM_ICONS, NATURE_ICONS, PLACE_ICONS, SYMBOL_ICONS, VALUE_ICONS } from "@/components/common/doorIcons";
import {
  APPROACHES, DOOR_COLORS, ITEMS, MAX_CUSTOM, NATURE, OTHER, PLACES, QUOTES, SYMBOLS, VALUES, WORDS, WORD_COUNT,
  type Choice, type DoorAnswers,
} from "@/data/doorProfile";
import { BORDER, FIELD, HEADING, MUTED, PRIMARY, TEXT, cardSx, fieldSx } from "./SetupUI";

// ─── Building blocks ─────────────────────────────────────────────────────────

function Question({ number, title, use, children }: { number: number; title: string; use: string; children: ReactNode }) {
  return (
    <Box component="section" aria-label={`ข้อ ${number}`} sx={{ ...cardSx, mb: 2 }}>
      <Typography component="h2" sx={{ color: HEADING, fontWeight: 800, fontSize: "1.02rem", lineHeight: 1.5 }}>{number}. {title}</Typography>
      <Typography sx={{ color: MUTED, fontSize: "0.8rem", mb: 1.5 }}>{use}</Typography>
      {children}
    </Box>
  );
}

const optionSx = (selected: boolean) => ({
  borderRadius: "16px", fontFamily: "inherit", color: selected ? PRIMARY : HEADING, transition: "all 0.18s",
  backgroundColor: selected ? `${PRIMARY}14` : FIELD, border: `2px solid ${selected ? PRIMARY : BORDER}`,
  "&:focus-visible": { outline: `3px solid ${PRIMARY}66` },
});

interface OptionsProps<Id extends string> {
  label: string;
  options: readonly (Choice & { id: Id })[];
  value?: Id;
  icons?: Record<Id, SvgIconComponent>;
  columns?: number;         // more than 2 stacks the icon above a short label
  onPick: (id: Id) => void;
}

function Options<Id extends string>({ label, options, value, icons, columns = 1, onPick }: OptionsProps<Id>) {
  const tile = columns > 2;
  return (
    <Box role="radiogroup" aria-label={label} sx={{ display: "grid", gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gap: 0.9 }}>
      {options.map((o) => {
        const selected = value === o.id;
        const Icon: SvgIconComponent | undefined = icons?.[o.id];
        return (
          <ButtonBase key={o.id} role="radio" aria-checked={selected} onClick={() => onPick(o.id)} sx={{
            ...optionSx(selected), gap: tile ? 0.5 : 1.25, px: tile ? 0.25 : 1.4, py: 1.1, minHeight: 48,
            flexDirection: tile ? "column" : "row", justifyContent: tile ? "center" : "flex-start", textAlign: tile ? "center" : "left",
          }}>
            {Icon && <Icon sx={{ color: selected ? PRIMARY : "#B08A5A", fontSize: tile ? "1.8rem" : "1.5rem", flexShrink: 0 }} />}
            <Typography component="span" sx={{ fontWeight: 700, fontSize: tile ? "0.78rem" : "0.9rem", lineHeight: 1.45 }}>{o.label}</Typography>
          </ButtonBase>
        );
      })}
    </Box>
  );
}

function OwnAnswer({ value, placeholder, onChange }: { value: string; placeholder: string; onChange: (text: string) => void }) {
  return (
    <Box sx={{ ...fieldSx, mt: 1 }}>
      <InputBase fullWidth value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)}
        inputProps={{ maxLength: MAX_CUSTOM, "aria-label": placeholder }} sx={{ fontSize: "1rem", color: HEADING }} />
    </Box>
  );
}

const withOther = <T extends Choice>(options: readonly T[]) => [...options, { id: OTHER, label: "อื่น ๆ (พิมพ์เอง)" } as const];

// ─── Q6: three words, chosen or typed ────────────────────────────────────────

function WordPicker({ words, onChange }: { words: string[]; onChange: (words: string[]) => void }) {
  const [own, setOwn] = useState("");
  const full = words.length >= WORD_COUNT;
  const typed = words.filter((w) => !(WORDS as readonly string[]).includes(w));
  const toggle = (word: string) => onChange(words.includes(word) ? words.filter((w) => w !== word) : [...words, word]);
  const addOwn = () => {
    const word = own.trim();
    if (word && !words.includes(word)) onChange([...words, word]);
    setOwn("");
  };

  return (
    <>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.9 }}>
        {[...WORDS, ...typed].map((word) => {
          const at = words.indexOf(word);
          return (
            <ButtonBase key={word} role="checkbox" aria-checked={at >= 0} disabled={full && at < 0} onClick={() => toggle(word)}
              sx={{ ...optionSx(at >= 0), px: 1.5, py: 1, gap: 0.6, fontWeight: 700, fontSize: "0.9rem", opacity: full && at < 0 ? 0.45 : 1 }}>
              {at >= 0 && <CheckRoundedIcon sx={{ fontSize: "1.05rem" }} />}{word}
            </ButtonBase>
          );
        })}
      </Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 1.25 }}>
        <Box sx={{ ...fieldSx, flex: 1, py: 0.8 }}>
          <InputBase fullWidth value={own} disabled={full} placeholder="หรือพิมพ์คำของตัวเอง" onChange={(e) => setOwn(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.nativeEvent.isComposing) addOwn(); }}
            inputProps={{ maxLength: MAX_CUSTOM, "aria-label": "คำของตัวเอง" }} sx={{ fontSize: "1rem", color: HEADING }} />
        </Box>
        <Button onClick={addOwn} disabled={full || !own.trim()} sx={{ color: PRIMARY, fontWeight: 800, textTransform: "none", borderRadius: "14px", minHeight: 44 }}>เพิ่ม</Button>
      </Box>
      <Typography role="status" sx={{ color: TEXT, fontWeight: 600, fontSize: "0.82rem", lineHeight: 1.6, mt: 1 }}>
        เลือกแล้ว {words.length}/{WORD_COUNT} คำ
        {words.length > 0 && <> เพื่อนจะเห็นเฉพาะคำแรก: <Box component="span" sx={{ color: PRIMARY, fontWeight: 800 }}>{words[0]}</Box></>}
      </Typography>
    </>
  );
}

// ─── Pages ───────────────────────────────────────────────────────────────────

export const QUESTION_PAGES = [
  { title: "สีและสัญลักษณ์", range: "ข้อ 1-2" },
  { title: "ธรรมชาติและสถานที่", range: "ข้อ 3-4" },
  { title: "คำพูดที่เป็นตัวคุณ", range: "ข้อ 5-6" },
  { title: "วิธีคิดและสิ่งสำคัญ", range: "ข้อ 7-9" },
];

interface DoorQuestionsProps { page: number; answers: DoorAnswers; onChange: (patch: DoorAnswers) => void }

/** The nine questions, a few at a time. The door is redrawn as its looks are chosen. */
export default function DoorQuestions({ page, answers: a, onChange }: DoorQuestionsProps) {
  const preview = (
    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", mb: 2, [SIDEWAYS]: cardSx }}>
      <Box sx={{ [SIDEWAYS]: { zoom: 2.1 } }}><IdentityDoor look={a} width={118} scene /></Box>
      <Typography sx={{ color: MUTED, fontWeight: 600, fontSize: "0.82rem", mt: 0.75, [SIDEWAYS]: { fontSize: "1rem", mt: 1.5 } }}>ตัวอย่างประตูของคุณ</Typography>
    </Box>
  );

  if (page === 0) return (
    <Split align="start" followLeft left={preview} right={<>
      <Question number={1} title="สีไหนที่เป็นตัวแทนของคุณมากที่สุด?" use="ใช้เป็นสีประตู">
        <Box role="radiogroup" aria-label="สี" sx={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 0.9 }}>
          {DOOR_COLORS.map((c) => {
            const selected = a.color === c.id;
            return (
              <ButtonBase key={c.id} role="radio" aria-checked={selected} onClick={() => onChange({ color: c.id })} sx={{ ...optionSx(selected), flexDirection: "column", gap: 0.5, py: 1, px: 0.25 }}>
                <Box sx={{ width: 34, height: 34, borderRadius: "50%", backgroundColor: c.color, border: `2px solid ${c.dark}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {selected && <CheckRoundedIcon sx={{ color: "#2C2218", fontSize: "1.3rem" }} />}
                </Box>
                <Typography component="span" sx={{ fontWeight: 700, fontSize: "0.78rem", lineHeight: 1.4 }}>{c.label}</Typography>
              </ButtonBase>
            );
          })}
        </Box>
      </Question>
      <Question number={2} title="สิ่งของอะไรที่เป็นตัวแทนของคุณ?" use="ใช้เป็นสัญลักษณ์กลางประตู">
        <Options label="สิ่งของ" options={SYMBOLS} value={a.symbol} icons={SYMBOL_ICONS} columns={4} onPick={(symbol) => onChange({ symbol })} />
        <ButtonBase role="radio" aria-checked={a.symbol === OTHER} onClick={() => onChange({ symbol: OTHER })} sx={{ ...optionSx(a.symbol === OTHER), width: "100%", mt: 0.9, py: 1.1, fontWeight: 700, fontSize: "0.9rem" }}>
          อื่น ๆ (พิมพ์เอง)
        </ButtonBase>
        {a.symbol === OTHER && <OwnAnswer value={a.symbolText ?? ""} placeholder="สิ่งของที่มีความหมายกับคุณ" onChange={(symbolText) => onChange({ symbolText })} />}
      </Question>
    </>} />
  );

  if (page === 1) return (
    <Split align="start" followLeft left={preview} right={<>
      <Question number={3} title="ถ้าเป็นสิ่งหนึ่งในธรรมชาติ คุณจะเป็นอะไร?" use="ใช้เป็นลวดลายบนประตู">
        <Options label="ธรรมชาติ" options={NATURE} value={a.nature} icons={NATURE_ICONS} columns={4} onPick={(nature) => onChange({ nature })} />
      </Question>
      <Question number={4} title="สถานที่แบบไหนที่ทำให้คุณเป็นตัวเองมากที่สุด?" use="ใช้เป็นฉากหลังประตู">
        <Options label="สถานที่" options={PLACES} value={a.place} icons={PLACE_ICONS} columns={2} onPick={(place) => onChange({ place })} />
      </Question>
    </>} />
  );

  if (page === 2) return (
    <Split align="start" left={
      <Question number={5} title="ประโยคไหนแทนตัวคุณได้มากที่สุด?" use="ใช้เป็นข้อความบนประตูที่เพื่อนจะได้อ่าน">
        <Options label="ประโยค" options={QUOTES} value={a.quote} onPick={(quote) => onChange({ quote })} />
      </Question>
    } right={
      <Question number={6} title="คำ 3 คำที่อยากให้คนอื่นจดจำเกี่ยวกับคุณ" use="คำแรกเป็นคำใบ้ให้เพื่อน อีก 2 คำเป็นความลับ">
        <WordPicker words={a.words ?? []} onChange={(words) => onChange({ words })} />
      </Question>
    } />
  );

  return (
    <Split align="start" left={<>
      <Question number={7} title="เมื่อเจอสิ่งที่ไม่คุ้นเคย คุณมักจะทำอย่างไร?" use="ใช้เป็นสัญลักษณ์บนซุ้มและคำปริศนา">
        <Options label="วิธีรับมือ" options={APPROACHES} value={a.approach} icons={APPROACH_ICONS} onPick={(approach) => onChange({ approach })} />
      </Question>
    </>} right={<>
      <Question number={8} title="อะไรมีความหมายกับคุณมากที่สุดในช่วงนี้?" use="แปลงเป็นคำปริศนา เพื่อนไม่เห็นคำตอบตรง ๆ">
        <Options label="สิ่งสำคัญ" options={VALUES} value={a.value} icons={VALUE_ICONS} onPick={(value) => onChange({ value })} />
      </Question>
      <Question number={9} title="สิ่งของที่คุณพกติดตัวหรือขาดไม่ได้?" use="ใช้เป็นเครื่องหมายเล็กบนประตู มีแค่คุณที่รู้ความหมาย">
        <Options label="ของติดตัว" options={withOther(ITEMS)} value={a.item} icons={ITEM_ICONS} columns={2} onPick={(item) => onChange({ item })} />
        {a.item === OTHER && <OwnAnswer value={a.itemText ?? ""} placeholder="ของที่คุณขาดไม่ได้" onChange={(itemText) => onChange({ itemText })} />}
      </Question>
    </>} />
  );
}
