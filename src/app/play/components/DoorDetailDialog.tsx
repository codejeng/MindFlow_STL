"use client";

import { Box, Dialog, IconButton, Typography } from "@mui/material";
import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import ActionButton from "@/components/common/ActionButton";
import DoorDescription from "@/components/common/DoorDescription";
import IdentityDoor from "@/components/common/IdentityDoor";
import { HEADING } from "@/components/common/GameUI";
import type { Player } from "@/context/GameContext";
import { symbolName } from "@/data/doorProfile";
import { doorLetter, type GameDoor } from "@/data/doors";

interface DoorDetailDialogProps {
  doors: GameDoor[];
  doorId: string;
  crossedOut: string[];
  target: Player;        // who the door would be matched with
  isSelf: boolean;       // the target is the guesser
  owner?: Player;        // who it is matched with already
  onMove: (doorId: string) => void;
  onPick: () => void;
  onClose: () => void;
}

/** One door up close: how it looks, its riddle and what its parts mean. */
export default function DoorDetailDialog({ doors, doorId, crossedOut, target, isSelf, owner, onMove, onPick, onClose }: DoorDetailDialogProps) {
  const open = doors.filter((d) => !crossedOut.includes(d.id));
  const at = open.findIndex((d) => d.id === doorId);
  const door = open[at];
  if (!door) return null;

  const letter = doorLetter(doors.indexOf(door));
  const step = (by: number) => onMove(open[(at + by + open.length) % open.length].id);
  const chosen = owner?.id === target.id;
  const who = isSelf ? "ตัวเอง" : target.name;

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs" aria-labelledby="door-title" PaperProps={{ sx: { borderRadius: "28px", m: 2, width: "calc(100% - 32px)", maxHeight: "calc(100dvh - 32px)" } }}>
      <Box sx={{ display: "flex", alignItems: "center", pl: 2.5, pr: 1, pt: 1 }}>
        <Typography id="door-title" component="h2" sx={{ flex: 1, minWidth: 0, color: HEADING, fontWeight: 900, fontSize: "1.2rem", lineHeight: 1.35, overflowWrap: "anywhere" }}>
          ประตู {letter} {symbolName(door.profile)}
        </Typography>
        <IconButton onClick={onClose} aria-label="ปิดคำอธิบาย"><CloseRoundedIcon /></IconButton>
      </Box>

      <Box sx={{ overflowY: "auto", px: 2.5, pb: 1 }}>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1.5 }}>
          <IconButton onClick={() => step(-1)} aria-label="ประตูก่อนหน้า" sx={{ backgroundColor: "#F3EDE1" }}><ChevronLeftRoundedIcon /></IconButton>
          <IdentityDoor look={door.profile} width={108} scene />
          <IconButton onClick={() => step(1)} aria-label="ประตูถัดไป" sx={{ backgroundColor: "#F3EDE1" }}><ChevronRightRoundedIcon /></IconButton>
        </Box>
        <DoorDescription profile={door.profile} />
      </Box>

      <Box sx={{ px: 2.5, pt: 1, pb: 2.5 }}>
        <ActionButton tone={chosen ? "accent" : "primary"} onClick={onPick} sx={{ py: 1.4 }}>
          {chosen ? `ยกเลิกที่เลือกให้${isSelf ? "" : " "}${who}` : `เลือกเป็นประตูของ${isSelf ? "" : " "}${who}`}
        </ActionButton>
      </Box>
    </Dialog>
  );
}
