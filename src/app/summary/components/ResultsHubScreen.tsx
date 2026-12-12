"use client";

import { useState } from "react";
import { Box, Button, ButtonBase, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from "@mui/material";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import LockRoundedIcon from "@mui/icons-material/LockRounded";
import ReplayRoundedIcon from "@mui/icons-material/ReplayRounded";
import { Screen, ScreenHeader, PlayerAvatar, cardSx, PRIMARY, HEADING, TEXT, MUTED } from "@/components/common/GameUI";
import type { Player } from "@/context/GameContext";

interface ResultsHubScreenProps {
  players: Player[];
  onOpenPlayer: (id: string) => void;
  onOpenGroup: () => void;
  onEditSheet: (id: string) => void;
  onLeave: (route: "/" | "/setup") => void;
}

const rowSx = {
  width: "100%", justifyContent: "flex-start", textAlign: "left", gap: 1.5, px: 1.5, py: 1.25, borderRadius: "20px", backgroundColor: "#FDFAF5",
  "&:hover": { backgroundColor: "#F6EFE3" }, "&:focus-visible": { outline: `3px solid ${PRIMARY}66` },
} as const;

export default function ResultsHubScreen({ players, onOpenPlayer, onOpenGroup, onEditSheet, onLeave }: ResultsHubScreenProps) {
  const [editing, setEditing] = useState(false);
  const [leaveTo, setLeaveTo] = useState<"/" | "/setup" | null>(null);

  return (
    <Screen>
      <ScreenHeader title="ผลการเรียนรู้" subtitle="บันทึกคะแนนครบทุกคนแล้ว" />

      <Box sx={{ ...cardSx, mb: 2 }}>
        <Typography component="h2" sx={{ color: HEADING, fontWeight: 800, fontSize: "1.05rem" }}>{editing ? "แก้ใบประเมินของใคร" : "ผลลัพธ์ของฉัน"}</Typography>
        <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.88rem", lineHeight: 1.6, mb: 1.5 }}>
          {editing ? "ให้เจ้าของใบประเมินเป็นคนแก้" : "เป็นข้อมูลส่วนตัว ให้แต่ละคนเปิดดูของตัวเอง"}
        </Typography>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          {players.map((p) => (
            <ButtonBase key={p.id} onClick={() => (editing ? onEditSheet(p.id) : onOpenPlayer(p.id))} sx={rowSx}>
              <PlayerAvatar player={p} size={42} />
              <Typography noWrap sx={{ flex: 1, minWidth: 0, color: HEADING, fontWeight: 800, fontSize: "1rem" }}>{p.name}</Typography>
              {!editing && <LockRoundedIcon sx={{ color: MUTED, fontSize: "1.15rem" }} />}
              <ChevronRightRoundedIcon sx={{ color: MUTED }} />
            </ButtonBase>
          ))}
        </Box>
        <Button onClick={() => setEditing(!editing)} sx={{ mt: 1, color: TEXT, fontWeight: 700, textTransform: "none", borderRadius: "12px", width: "100%" }}>
          {editing ? "กลับไปดูผล" : "แก้คะแนนในใบประเมิน"}
        </Button>
      </Box>

      <ButtonBase onClick={onOpenGroup} sx={{ ...cardSx, width: "100%", justifyContent: "flex-start", textAlign: "left", gap: 1.5, mb: 3 }}>
        <Box sx={{ width: 46, height: 46, borderRadius: "50%", backgroundColor: `${PRIMARY}1F`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <GroupsRoundedIcon sx={{ color: PRIMARY }} />
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography sx={{ color: HEADING, fontWeight: 800, fontSize: "1.05rem" }}>ภาพรวมกลุ่ม</Typography>
          <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.86rem" }}>ดูด้วยกันได้ ไม่แสดงผลรายบุคคล</Typography>
        </Box>
        <ChevronRightRoundedIcon sx={{ color: MUTED }} />
      </ButtonBase>

      <Box sx={{ display: "flex", justifyContent: "center", gap: 1 }}>
        <Button startIcon={<HomeRoundedIcon />} onClick={() => setLeaveTo("/")} sx={{ color: TEXT, fontWeight: 700, textTransform: "none" }}>กลับหน้าแรก</Button>
        <Button startIcon={<ReplayRoundedIcon />} onClick={() => setLeaveTo("/setup")} sx={{ color: TEXT, fontWeight: 700, textTransform: "none" }}>เล่นอีกครั้ง</Button>
      </Box>

      <Dialog open={leaveTo !== null} onClose={() => setLeaveTo(null)} PaperProps={{ sx: { borderRadius: "24px", p: 1 } }}>
        <DialogTitle sx={{ fontWeight: 800 }}>ออกจากหน้าผลลัพธ์?</DialogTitle>
        <DialogContent><Typography>ผลของทุกคนจะหายไป ใครอยากเก็บไว้ให้ดาวน์โหลด PDF ก่อน</Typography></DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={() => setLeaveTo(null)} sx={{ color: TEXT, fontWeight: 700 }}>ยังไม่ออก</Button>
          <Button variant="contained" color="error" sx={{ borderRadius: "12px", fontWeight: 700 }} onClick={() => leaveTo && onLeave(leaveTo)}>ออกเลย</Button>
        </DialogActions>
      </Dialog>
    </Screen>
  );
}
