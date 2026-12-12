"use client";

import { Box, IconButton, InputBase, Typography } from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";
import ActionButton from "@/components/common/ActionButton";
import { usePersistedState } from "@/hooks/usePersistedState";
import { useGame, type Player } from "@/context/GameContext";
import { supportPoints } from "@/data/finalPhase";
import { Screen, ScreenHeader, PlayerAvatar, cardSx, PRIMARY, HEADING, TEXT } from "@/components/common/GameUI";

const MAX_COINS = 999;

interface CoinCountScreenProps {
  players: Player[];
  onDone: () => void;
}

/** The only time the app asks about coins: once everyone is out and a winner is due. */
export default function CoinCountScreen({ players, onDone }: CoinCountScreenProps) {
  const { abilityHistory, finalCoins, setFinalCoins } = useGame();
  const [coins, setCoins] = usePersistedState<Record<string, number | undefined>>("play.coins", finalCoins);
  const complete = players.every((p) => coins[p.id] !== undefined);

  const change = (id: string, value: number | undefined) =>
    setCoins((prev) => ({ ...prev, [id]: value === undefined ? undefined : Math.min(MAX_COINS, Math.max(0, value)) }));

  const submit = () => {
    setFinalCoins(Object.fromEntries(players.map((p) => [p.id, coins[p.id] ?? 0])));
    onDone();
  };

  return (
    <Screen>
      <ScreenHeader title="นับเหรียญบนกระดาน" subtitle="ทุกคนออกได้แล้ว! มาหาผู้ชนะกัน" />
      <Box sx={{ ...cardSx, mb: 2.5 }}>
        <Typography sx={{ color: TEXT, fontWeight: 600, fontSize: "0.92rem", lineHeight: 1.6, textAlign: "center", mb: 2 }}>
          กรอกจำนวนเหรียญที่แต่ละคนมี<br />ระบบจะรวมกับคะแนนช่วยเหลือให้
        </Typography>
        <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexDirection: "column", gap: 1.5 }}>
          {players.map((p) => (
            <Box component="li" key={p.id} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <PlayerAvatar player={p} size={40} />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography noWrap sx={{ color: HEADING, fontWeight: 800, fontSize: "0.95rem", lineHeight: 1.4 }}>{p.name}</Typography>
                <Typography noWrap sx={{ color: TEXT, fontWeight: 600, fontSize: "0.8rem", lineHeight: 1.4 }}>ช่วยเหลือ +{supportPoints(abilityHistory, p.id)}</Typography>
              </Box>
              <IconButton aria-label={`ลดเหรียญของ ${p.name}`} disabled={!coins[p.id]} onClick={() => change(p.id, (coins[p.id] ?? 0) - 1)}
                sx={{ width: 40, height: 40, backgroundColor: "#F3EDE1", color: HEADING }}>
                <RemoveRoundedIcon fontSize="small" />
              </IconButton>
              <InputBase
                value={coins[p.id] ?? ""} placeholder="0"
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, "");
                  change(p.id, digits === "" ? undefined : Number(digits));
                }}
                inputProps={{ "aria-label": `เหรียญของ ${p.name}`, inputMode: "numeric" }}
                sx={{
                  width: 60, height: 44, borderRadius: "14px", backgroundColor: "#FDFAF5",
                  border: `2px solid ${coins[p.id] === undefined ? "rgba(180,155,120,0.35)" : PRIMARY}`,
                  "& input": { textAlign: "center", p: 0, fontWeight: 800, fontSize: "1.15rem", color: HEADING },
                }}
              />
              <IconButton aria-label={`เพิ่มเหรียญของ ${p.name}`} onClick={() => change(p.id, (coins[p.id] ?? 0) + 1)}
                sx={{ width: 40, height: 40, backgroundColor: `${PRIMARY}1F`, color: PRIMARY }}>
                <AddRoundedIcon fontSize="small" />
              </IconButton>
            </Box>
          ))}
        </Box>
      </Box>
      <ActionButton tone="gold" disabled={!complete} onClick={submit}>
        {complete ? "ประกาศผู้ชนะ" : "กรอกให้ครบทุกคน (ไม่มีเหรียญใส่ 0)"}
      </ActionButton>
    </Screen>
  );
}
