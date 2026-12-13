"use client";

import { Box, Typography } from "@mui/material";
import LockRoundedIcon from "@mui/icons-material/LockRounded";
import { describeDoor, type DoorProfile } from "@/data/doorProfile";
import { HEADING, TEXT, MUTED } from "./GameUI";

/** What a door says and means. Parts meant only for its owner need `forOwner`. */
export default function DoorDescription({ profile, forOwner = false }: { profile: DoorProfile; forOwner?: boolean }) {
  const { quote, riddle, lines } = describeDoor(profile);
  return (
    <Box>
      <Box sx={{ px: 2, py: 1.5, borderRadius: "20px", backgroundColor: "#FFF5DA", textAlign: "center" }}>
        <Typography sx={{ color: HEADING, fontWeight: 800, fontSize: "1.05rem", lineHeight: 1.55 }}>&ldquo;{quote}&rdquo;</Typography>
        {riddle.map((line) => (
          <Typography key={line} sx={{ color: "#5E4716", fontWeight: 500, fontSize: "0.92rem", lineHeight: 1.65, mt: 0.5 }}>{line}</Typography>
        ))}
      </Box>
      <Box component="dl" sx={{ m: 0, mt: 1.5, display: "flex", flexDirection: "column", gap: 0.9 }}>
        {lines.filter((l) => forOwner || !l.ownerOnly).map((l) => (
          <Box key={l.label} sx={{ display: "flex", gap: 1.25 }}>
            <Typography component="dt" sx={{ flex: "0 0 40%", color: TEXT, fontWeight: 600, fontSize: "0.86rem", lineHeight: 1.55 }}>{l.label}</Typography>
            <Typography component="dd" sx={{ m: 0, flex: 1, minWidth: 0, color: HEADING, fontWeight: 700, fontSize: "0.9rem", lineHeight: 1.55, overflowWrap: "anywhere" }}>
              {l.text}
              {l.ownerOnly && (
                <Box component="span" sx={{ display: "flex", alignItems: "center", gap: 0.4, color: MUTED, fontWeight: 600, fontSize: "0.76rem" }}>
                  <LockRoundedIcon sx={{ fontSize: "0.9rem" }} />เพื่อนจะไม่เห็นคำอธิบายนี้
                </Box>
              )}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
