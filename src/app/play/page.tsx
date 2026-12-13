"use client";

import { useState } from "react";
import { Box, Typography, Button, Container, Chip, Dialog, DialogTitle, DialogContent, DialogActions } from "@mui/material";
import { AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useGame, isGameMaster, CHARACTERS, type Player } from "@/context/GameContext";
import { LIFE_EVENT_CARD_COUNT } from "@/data/questions";
import { isGuessCorrect, type DoorGuess } from "@/data/doors";
import { FINAL_LAPS, pendingHelpers, type EndReason } from "@/data/finalPhase";
import ClientOnly from "@/components/common/ClientOnly";
import { usePersistedState } from "@/hooks/usePersistedState";
import PageTransition from "@/components/common/PageTransition";
import GameFrame from "@/components/common/GameFrame";
import DashboardScreen from "./components/DashboardScreen";
import MissionGateScreen from "./components/MissionGateScreen";
import DoorPuzzleScreen from "./components/DoorPuzzleScreen";
import PuzzleResultScreen from "./components/PuzzleResultScreen";
import FinalPhaseIntroScreen from "./components/FinalPhaseIntroScreen";
import AssistResultScreen, { type AssistResult } from "./components/AssistResultScreen";
import ScoresScreen from "./components/ScoresScreen";
import HistoryScreen from "./components/HistoryScreen";
import EndingScreen from "./components/EndingScreen";
import CoinCountScreen from "./components/CoinCountScreen";
import ResultScreen from "./components/ResultScreen";
import GameMasterScreen from "./components/GameMasterScreen";
import DiceScreen from "./components/DiceScreen";
import TurnStartScreen from "./components/TurnStartScreen";
import TurnEndScreen, { type CoinNote } from "./components/TurnEndScreen";
import StopCircleRoundedIcon from "@mui/icons-material/StopCircleRounded";
import LifeEventActionScreen from "./components/LifeEventActionScreen";
import GoodMomentActionScreen from "./components/GoodMomentActionScreen";
import ChallengeMomentActionScreen from "./components/ChallengeMomentActionScreen";

type PlayState =
  | "dashboard" | "dice" | "turn" | "life_event_action" | "good_moment_action" | "challenge_moment_action" | "turn_end"
  | "mission_gate" | "door_puzzle" | "puzzle_result"
  | "final_phase_intro" | "game_master" | "assist_result" | "scores" | "history"
  | "ending" | "coin_count" | "result";

const PRIMARY = "#5A7A65";

function Play() {
  const router = useRouter();
  const {
    players, turnOrder, currentTurnIndex, turnNumber,
    nextTurn, getCurrentPlayer, finishGame,
    recordChannelPlay,
    doors, passMissionGate, exitMaze,
    finalPhaseStart, abilityHistory, channelHistory, endGame, recordWrongGuess,
  } = useGame();

  const [playState, setPlayState]         = usePersistedState<PlayState>("play.screen", "dashboard");
  const [confirmFinish, setConfirmFinish] = useState(false);
  const [coinNote, setCoinNote] = usePersistedState<CoinNote | null>("play.coinNote", null);

  const [puzzleCorrect, setPuzzleCorrect] = usePersistedState("play.puzzleCorrect", false);
  const [masterId, setMasterId] = usePersistedState<string | null>("play.masterId", null);
  const [assist, setAssist] = usePersistedState<AssistResult | null>("play.assist", null);
  // Screens still to show before the next turn, e.g. announcement then dashboard
  const [upNext, setUpNext] = usePersistedState<PlayState[]>("play.upNext", []);

  // Tied to its turn, so the next player always starts without a roll
  const [lastRoll, setLastRoll] = usePersistedState<{ turnNumber: number; value: number } | null>("play.roll", null);

  const currentPlayer = getCurrentPlayer();
  const orderedPlayers = turnOrder
    .map((id) => players.find((p) => p.id === id))
    .filter((p) => p !== undefined);
  const everyoneOut = players.every(isGameMaster);
  const isOver = ["ending", "coin_count", "result"].includes(playState);
  const isFinal = finalPhaseStart !== null;
  const char = CHARACTERS.find((c) => c.id === currentPlayer?.characterId);

  const handleSelectChannel = (channelId: string) => {
    if (channelId === "mission-gate") setPlayState("mission_gate");
    else if (channelId === "good-moments") setPlayState("good_moment_action");
    else if (channelId === "challenge-moments") setPlayState("challenge_moment_action");
    else setPlayState("life_event_action");
  };

  // ── Finishing a card ───────────────────────────────────────────────────────

  const handleLifeEventFinish = () => {
    if (!currentPlayer) return;
    recordChannelPlay({ playerId: currentPlayer.id, channel: "life-event", turnIndex: currentTurnIndex });
    setCoinNote(null);
    setPlayState("turn_end");
  };

  const handleGoodMomentFinish = () => {
    if (!currentPlayer) return;
    recordChannelPlay({ playerId: currentPlayer.id, channel: "good-moments", turnIndex: currentTurnIndex });
    setCoinNote({ text: `${currentPlayer.name} รับ 1 เหรียญจากกองกลาง`, gain: true });
    setPlayState("turn_end");
  };

  const handleChallengeResult = (success: boolean) => {
    if (!currentPlayer) return;
    recordChannelPlay({ playerId: currentPlayer.id, channel: "challenge-moments", turnIndex: currentTurnIndex, success });
    setCoinNote(success
      ? { text: "ทุกคนรับคนละ 2 เหรียญจากกองกลาง", gain: true }
      : { text: "ทุกคนคืนคนละ 1 เหรียญเข้ากองกลาง", gain: false });
    setPlayState("turn_end");
  };

  // ── Between turns ──────────────────────────────────────────────────────────

  const showInOrder = (screens: PlayState[]) => {
    setPlayState(screens[0]);
    setUpNext(screens.slice(1));
  };
  const showNext = () => showInOrder(upNext.length > 0 ? upNext : ["dashboard"]);

  /** Moves to the next player, or to the ending once a closing condition is met. */
  const passTurn = (before: PlayState[]) => {
    const reason: EndReason | null = everyoneOut ? "everyone-out"
      : channelHistory.filter((c) => c.channel === "life-event").length >= LIFE_EVENT_CARD_COUNT ? "cards"
      : null;
    if (reason) endGame(reason);
    else nextTurn();
    showInOrder([...before, reason ? "ending" : "dashboard"]);
  };

  const describeAssist = (kind: AssistResult["kind"], target: Player): AssistResult => {
    const ids = pendingHelpers(abilityHistory, target.id);
    return { kind, target, helpers: players.filter((p) => ids.includes(p.id)) };
  };

  /** Ends a turn in which the player did not leave the maze. */
  const endTurn = () => {
    const helped = currentPlayer && !isGameMaster(currentPlayer) ? describeAssist("stayed", currentPlayer) : null;
    if (helped && helped.helpers.length > 0) {
      setAssist(helped);
      passTurn(["assist_result"]);
    } else {
      passTurn([]);
    }
  };

  const handleGateCleared = () => {
    if (!currentPlayer) return;
    passMissionGate(currentPlayer.id);
    setPlayState("door_puzzle");
  };

  const handleGuess = (guess: DoorGuess) => {
    if (!currentPlayer) return;
    const correct = isGuessCorrect(doors, guess);
    if (correct) {
      // Read the open help first: leaving the maze settles it
      const result = describeAssist("helped", currentPlayer);
      setAssist(finalPhaseStart === null ? null : result.helpers.length > 0 ? result : { ...result, kind: "alone" });
      exitMaze(currentPlayer.id);
    } else {
      recordWrongGuess(currentPlayer.id);
    }
    setPuzzleCorrect(correct);
    setPlayState("puzzle_result");
  };

  const handleResultNext = () => {
    if (!puzzleCorrect) endTurn();
    else passTurn([assist ? "assist_result" : "final_phase_intro"]);
  };

  const openMaster = (playerId: string) => {
    setMasterId(playerId);
    setPlayState("game_master");
  };

  const handleEndGame = (reason: EndReason) => {
    setConfirmFinish(false);
    endGame(reason);
    showInOrder(["ending"]);
  };

  const handleFinalFinish = () => {
    finishGame();
    router.push("/summary");
  };

  if (!currentPlayer) {
    return (
      <Container maxWidth="sm" sx={{ py: 8, textAlign: "center" }}>
        <Typography variant="h5">ไม่พบข้อมูลเกม</Typography>
        <Button onClick={() => router.push("/")} sx={{ mt: 2 }}>กลับหน้าแรก</Button>
      </Container>
    );
  }

  return (
    <PageTransition>
      <GameFrame topBar={!isOver && (
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
          {/* These screens are about the turn that just ended, while the count is already on the next */}
          {["assist_result", "final_phase_intro"].includes(playState) ? <span /> : (
            <Chip
              label={`เทิร์น ${currentTurnIndex + 1} / ${turnOrder.length}`}
              sx={{ backgroundColor: PRIMARY, color: "white", fontWeight: 600 }}
            />
          )}
          <Button
            variant="outlined" color="error" size="small"
            startIcon={<StopCircleRoundedIcon />}
            onClick={() => setConfirmFinish(true)}
            sx={{ borderRadius: 2 }}
          >
            จบเกม
          </Button>
        </Box>
      )}
      >
        {/* Screens */}
        <AnimatePresence mode="wait">
          {playState === "dashboard" && (
            <DashboardScreen
              key="dashboard"
              players={orderedPlayers}
              currentPlayer={currentPlayer}
              onRoll={() => setPlayState("dice")}
              onPlay={() => setPlayState("turn")}
              onMissionGate={() => handleSelectChannel("mission-gate")}
              onOpenMaster={openMaster}
              isFinal={isFinal}
              onFinish={() => setConfirmFinish(true)}
              onScores={() => setPlayState("scores")}
              onHistory={() => setPlayState("history")}
            />
            )}
          {playState === "dice" && (
            <DiceScreen
              key="dice"
              player={currentPlayer}
              value={lastRoll?.turnNumber === turnNumber ? lastRoll.value : null}
              onRoll={(value) => setLastRoll({ turnNumber, value })}
              onNext={() => setPlayState("turn")}
              onBack={() => setPlayState("dashboard")}
            />
            )}
          {playState === "turn" && (
            <TurnStartScreen
              key="turn"
              currentPlayer={currentPlayer}
              char={char}
              turnIndex={currentTurnIndex}
              totalTurns={turnOrder.length}
              onSelectChannel={handleSelectChannel}
              onSkip={endTurn}
              onBack={() => setPlayState("dashboard")}
            />
            )}
          {playState === "life_event_action" && (
            <LifeEventActionScreen
              key="life_event_action"
              currentPlayer={currentPlayer}
              onDone={handleLifeEventFinish}
              onBack={() => setPlayState("turn")}
            />
            )}
          {playState === "good_moment_action" && (
            <GoodMomentActionScreen
              key="good_moment_action"
              currentPlayer={currentPlayer}
              onDone={handleGoodMomentFinish}
              onBack={() => setPlayState("turn")}
            />
            )}
          {playState === "challenge_moment_action" && (
            <ChallengeMomentActionScreen
              key="challenge_moment_action"
              currentPlayer={currentPlayer}
              onResult={handleChallengeResult}
              onBack={() => setPlayState("turn")}
            />
            )}
          {playState === "turn_end" && (
            <TurnEndScreen
              key="turn_end"
              player={currentPlayer}
              coinNote={coinNote}
              onNext={() => {
                  setCoinNote(null);
                  endTurn();
              }}
            />
            )}
          {playState === "mission_gate" && (
            <MissionGateScreen
              key="mission_gate"
              player={currentPlayer}
              onBack={() => { setPlayState("dashboard"); }}
              onPassed={handleGateCleared}
              onNotYet={endTurn}
            />
            )}
          {playState === "door_puzzle" && (
            <DoorPuzzleScreen
              key="door_puzzle"
              player={currentPlayer}
              players={orderedPlayers}
              onBack={() => setPlayState("mission_gate")}
              onSubmit={handleGuess}
            />
            )}
          {playState === "puzzle_result" && (
            <PuzzleResultScreen
              key="puzzle_result"
              player={currentPlayer}
              correct={puzzleCorrect}
              onNext={handleResultNext}
            />
            )}
          {playState === "final_phase_intro" && (
            <FinalPhaseIntroScreen key="final_phase_intro" onNext={showNext} />
            )}
          {playState === "assist_result" && assist && (
            <AssistResultScreen key="assist_result" result={assist} onNext={showNext} />
            )}
          {playState === "game_master" && masterId && isFinal && (
            <GameMasterScreen
              key="game_master"
              masterId={masterId}
              players={orderedPlayers}
              onSelectMaster={setMasterId}
              onDone={() => setPlayState("dashboard")}
            />
            )}
          {playState === "scores" && (
            <ScoresScreen key="scores" players={orderedPlayers} onBack={() => setPlayState("dashboard")} />
            )}
          {playState === "history" && (
            <HistoryScreen key="history" players={orderedPlayers} onBack={() => setPlayState("dashboard")} />
            )}
          {playState === "ending" && (
            <EndingScreen
              key="ending"
                // Coins only matter when there is a winner to announce
              onNext={() => setPlayState(everyoneOut ? "coin_count" : "result")}
            />
            )}
          {playState === "coin_count" && (
            <CoinCountScreen key="coin_count" players={orderedPlayers} onDone={() => setPlayState("result")} />
            )}
          {playState === "result" && (
            <ResultScreen
              key="result"
              players={orderedPlayers}
              onEditCoins={() => setPlayState("coin_count")}
              onNext={handleFinalFinish}
            />
            )}
        </AnimatePresence>
      </GameFrame>

      {/* Finish game dialog */}
      <Dialog open={confirmFinish} onClose={() => setConfirmFinish(false)}
        PaperProps={{ sx: { borderRadius: 2, p: 1 } }}
      >
        <DialogTitle fontWeight={700}>
          จบเกม?
        </DialogTitle>
        <DialogContent>
          <Typography>
            {isFinal
              ? `กด “ครบ ${FINAL_LAPS} รอบแล้ว” เมื่อเดินรอบกระดานครบ ${FINAL_LAPS} รอบ หรือเลือกเหตุผลอื่นที่ทำให้เกมจบ`
              : "กด “การ์ดหมดแล้ว” เมื่อการ์ด Life Event บนกระดานหมด หรือ “หยุดเล่น” ถ้าอยากจบก่อนกำหนด"}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1, flexWrap: "wrap" }} disableSpacing>
          <Button onClick={() => setConfirmFinish(false)} sx={{ color: "#7A6248" }}>
            ยกเลิก
          </Button>
          <Button variant="outlined" color="error" sx={{ borderRadius: "12px" }} onClick={() => handleEndGame("stopped")}>
            หยุดเล่น
          </Button>
          <Button variant={isFinal ? "outlined" : "contained"} color="error" sx={{ borderRadius: "12px" }} onClick={() => handleEndGame("cards")}>
            การ์ดหมดแล้ว
          </Button>
          {isFinal && (
            <Button fullWidth variant="contained" color="error" sx={{ borderRadius: "12px", py: 1.25 }} onClick={() => handleEndGame("laps")}>
              ครบ {FINAL_LAPS} รอบแล้ว
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </PageTransition>
  );
}

export default function PlayPage() {
  return <ClientOnly><Play /></ClientOnly>;
}
