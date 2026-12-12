"use client";

import { Box, Typography } from "@mui/material";
import { motion } from "framer-motion";
import SignpostRoundedIcon from "@mui/icons-material/SignpostRounded";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import ActionButton from "@/components/common/ActionButton";
import { GateArt } from "@/components/common/StoryArt";
import type { Player } from "@/context/GameContext";
import { ASSIST_POINTS } from "@/data/finalPhase";
import { Screen, PlayerAvatar, cardSx, PRIMARY, HEADING, TEXT, GOLD_TEXT } from "@/components/common/GameUI";

/** helped: out with a Game Master's help, stayed: helped but still inside, alone: out without help */
export interface AssistResult {
  kind: "helped" | "stayed" | "alone";
  target: Player;
  helpers: Player[];
}

const TITLE = { helped: "ช่วยสำเร็จ!", stayed: "ใช้ความสามารถแล้ว", alone: "ออกได้ด้วยตนเอง!" } as const;

export default function AssistResultScreen({ result, onNext }: { result: AssistResult; onNext: () => void }) {
  const { kind, target, helpers } = result;
  const names = helpers.map((h) => h.name).join(" และ ");

  return (
    <Screen>
      <Box sx={{ ...cardSx, textAlign: "center", mt: 3, mb: 2.5, py: 3.5 }}>
        <Typography component="h1" role="status" sx={{ color: kind === "stayed" ? HEADING : PRIMARY, fontWeight: 900, fontSize: "1.7rem", lineHeight: 1.35 }}>
          {TITLE[kind]}
        </Typography>

        <Box sx={{ height: 190, my: 1.5, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {kind === "alone" && <GateArt />}
          {kind === "stayed" && (
            <Box component={motion.div} animate={{ rotate: [-4, 4, -4] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}>
              <SignpostRoundedIcon sx={{ fontSize: 150, color: "#D9A06A" }} />
            </Box>
          )}
          {kind === "helped" && (
            <Box sx={{ display: "flex", alignItems: "center" }}>
              {[...helpers, target].map((p, i) => (
                <Box
                  key={p.id} component={motion.div}
                  initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: [0, -10, 0] }}
                  transition={{ opacity: { duration: 0.3 }, y: { duration: 1.4, repeat: Infinity, ease: "easeInOut", delay: i * 0.2 } }}
                  sx={{ ml: i ? -1.5 : 0, borderRadius: "50%", border: "5px solid #FFFFFF", boxShadow: "0 6px 20px rgba(100,70,30,0.18)", backgroundColor: "#FFFFFF" }}
                >
                  <PlayerAvatar player={p} size={helpers.length > 2 ? 74 : 104} />
                </Box>
              ))}
            </Box>
          )}
        </Box>

        <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "1.02rem", lineHeight: 1.7 }}>
          {kind === "helped" && <>ความสามารถของ {names}<br />ช่วยให้ <b>{target.name}</b> ออกจากเขาวงกตได้!</>}
          {kind === "stayed" && <><b>{target.name}</b> ยังอยู่ในเขาวงกต<br />ลองวางแผนช่วยกันอีกครั้ง</>}
          {kind === "alone" && <><b>{target.name}</b> หาทางออกได้เอง<br />รอบนี้ไม่มีคะแนนช่วยเหลือ</>}
        </Typography>

        {kind !== "alone" && (
          <Box sx={{
            mt: 2, px: 2, py: 1.25, borderRadius: "20px", display: "flex", alignItems: "center", justifyContent: "center", gap: 1,
            backgroundColor: "#FFF8E4", border: "1.5px solid #F0D6A0",
          }}>
            <StarRoundedIcon sx={{ color: "#E8B12F", fontSize: "2.2rem" }} />
            <Box sx={{ textAlign: "left" }}>
              <Typography sx={{ color: GOLD_TEXT, fontWeight: 700, fontSize: "0.85rem", lineHeight: 1.4 }}>
                คะแนนช่วยเหลือของ {names}
              </Typography>
              <Typography sx={{ color: HEADING, fontWeight: 900, fontSize: "1.2rem", lineHeight: 1.3 }}>{helpers.length > 1 && "คนละ "}+{ASSIST_POINTS[kind]} คะแนน</Typography>
            </Box>
          </Box>
        )}
      </Box>

      <ActionButton onClick={onNext}>ไปต่อ</ActionButton>
    </Screen>
  );
}
