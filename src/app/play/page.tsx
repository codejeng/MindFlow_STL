"use client";

import { useState, useCallback } from "react";
import { Box, Typography, Button, Container, Chip, Dialog, DialogTitle, DialogContent, DialogActions } from "@mui/material";
import { AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useGame, isGameMaster, CHARACTERS, type Player } from "@/context/GameContext";
import { LIFE_EVENT_CARD_COUNT } from "@/data/questions";
import { isGuessCorrect, type DoorGuess } from "@/data/doors";
import { finalRoundsLeft, finalTurnsLeft, pendingHelpers, type EndReason } from "@/data/finalPhase";
import PageTransition from "@/components/common/PageTransition";
import CSSParticles from "@/components/common/CSSParticles";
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
import TurnStartScreen from "./components/TurnStartScreen";
import MissionUpdateScreen, { type CoinNote } from "./components/MissionUpdateScreen";
import StopCircleRoundedIcon from "@mui/icons-material/StopCircleRounded";
import LifeEventActionScreen from "./components/LifeEventActionScreen";
import GoodMomentActionScreen from "./components/GoodMomentActionScreen";
import ChallengeMomentActionScreen from "./components/ChallengeMomentActionScreen";

type PlayState =
  | "dashboard" | "turn" | "life_event_action" | "good_moment_action" | "challenge_moment_action" | "mission_update"
  | "mission_gate" | "door_puzzle" | "puzzle_result"
  | "final_phase_intro" | "game_master" | "assist_result" | "scores" | "history"
  | "ending" | "coin_count" | "result";

const BG = "#FDF6EE";
const PRIMARY = "#5A7A65";

export default function PlayPage() {
  const router = useRouter();
  const {
    players, turnOrder, currentTurnIndex,
    nextTurn, getCurrentPlayer, finishGame,
    updateMissionProgress,
    recordChannelPlay,
    doors, passMissionGate, exitMaze,
    turnNumber, finalPhaseStart, abilityHistory, channelHistory, endGame, recordWrongGuess,
  } = useGame();

  const [playState, setPlayState]         = useState<PlayState>("dashboard");
  const [confirmFinish, setConfirmFinish] = useState(false);
  const [coinNote, setCoinNote] = useState<CoinNote | null>(null);

  const [puzzleCorrect, setPuzzleCorrect] = useState(false);
  const [masterId, setMasterId] = useState<string | null>(null);
  const [assist, setAssist] = useState<AssistResult | null>(null);
  // Screens still to show before the next turn, e.g. announcement then dashboard
  const [upNext, setUpNext] = useState<PlayState[]>([]);

  const currentPlayer = getCurrentPlayer();
  const orderedPlayers = turnOrder
    .map((id) => players.find((p) => p.id === id))
    .filter((p) => p !== undefined);
  const everyoneOut = players.every(isGameMaster);
  const isOver = ["ending", "coin_count", "result"].includes(playState);
  const turnsLeft = finalPhaseStart === null ? null : finalTurnsLeft(finalPhaseStart, turnNumber, players.length);
  const roundsLeft = finalPhaseStart === null ? null : finalRoundsLeft(finalPhaseStart, turnNumber, players.length);
  const char = CHARACTERS.find((c) => c.id === currentPlayer?.characterId);

  const handleSelectChannel = (channelId: string) => {
    if (channelId === "mission-gate") setPlayState("mission_gate");
    else if (channelId === "good-moments") setPlayState("good_moment_action");
    else if (channelId === "challenge-moments") setPlayState("challenge_moment_action");
    else setPlayState("life_event_action");
  };

  // ── Finishing a card ───────────────────────────────────────────────────────

  const handleLifeEventFinish = useCallback(() => {
    if (!currentPlayer) return;
    recordChannelPlay({ playerId: currentPlayer.id, channel: "life-event", turnIndex: currentTurnIndex });
    updateMissionProgress(currentPlayer.id, "life-event");
    setCoinNote(null);
    setPlayState("mission_update");
  }, [currentPlayer, currentTurnIndex, updateMissionProgress, recordChannelPlay]);

  const handleGoodMomentFinish = useCallback(() => {
    if (!currentPlayer) return;
    recordChannelPlay({ playerId: currentPlayer.id, channel: "good-moments", turnIndex: currentTurnIndex });
    updateMissionProgress(currentPlayer.id, "good-moments");
    setCoinNote({ text: `${currentPlayer.name} รับ 1 เหรียญจากกองกลาง`, gain: true });
    setPlayState("mission_update");
  }, [currentPlayer, currentTurnIndex, updateMissionProgress, recordChannelPlay]);

  const handleChallengeResult = useCallback((success: boolean) => {
    if (!currentPlayer) return;
    recordChannelPlay({ playerId: currentPlayer.id, channel: "challenge-moments", turnIndex: currentTurnIndex, success });
    if (success) updateMissionProgress(currentPlayer.id, "challenge");
    setCoinNote(success
      ? { text: "ทุกคนรับคนละ 2 เหรียญจากกองกลาง", gain: true }
      : { text: "ทุกคนคืนคนละ 1 เหรียญเข้ากองกลาง", gain: false });
    setPlayState("mission_update");
  }, [currentPlayer, currentTurnIndex, updateMissionProgress, recordChannelPlay]);

  // ── Between turns ──────────────────────────────────────────────────────────

  const showInOrder = (screens: PlayState[]) => {
    setPlayState(screens[0]);
    setUpNext(screens.slice(1));
  };
  const showNext = () => showInOrder(upNext.length > 0 ? upNext : ["dashboard"]);

  /** Moves to the next player, or to the ending once a closing condition is met. */
  const passTurn = (before: PlayState[]) => {
    const lastFinalTurn = finalPhaseStart !== null && turnNumber > finalPhaseStart && turnsLeft !== null && turnsLeft <= 1;
    const reason: EndReason | null = everyoneOut ? "everyone-out"
      : lastFinalTurn ? "rounds"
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

  const handleGateCleared = useCallback(() => {
    if (!currentPlayer) return;
    passMissionGate(currentPlayer.id);
    setPlayState("door_puzzle");
  }, [currentPlayer, passMissionGate]);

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

  const openMaster = useCallback((playerId: string) => {
    setMasterId(playerId);
    setPlayState("game_master");
  }, []);

  const handleEndGame = (reason: EndReason) => {
    setConfirmFinish(false);
    endGame(reason);
    showInOrder(["ending"]);
  };

  const handleFinalFinish = useCallback(() => {
    finishGame();
    router.push("/summary");
  }, [finishGame, router]);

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
      <Box sx={{ minHeight: "100vh", background: BG, pb: 6, position: "relative", overflowX: "hidden" }}>
        <CSSParticles />
        <Container maxWidth="sm" sx={{ py: 3, position: "relative", zIndex: 1 }}>

          {/* Top Bar */}
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: isOver ? 0 : 3 }}>
            {!isOver && (
              <Chip
                label={`เทิร์น ${currentTurnIndex + 1} / ${turnOrder.length}`}
                sx={{ backgroundColor: PRIMARY, color: "white", fontWeight: 600 }}
              />
            )}
            {!isOver && (
              <Button
                variant="outlined" color="error" size="small"
                startIcon={<StopCircleRoundedIcon />}
                onClick={() => setConfirmFinish(true)}
                sx={{ borderRadius: 2 }}
              >
                จบเกม
              </Button>
            )}
          </Box>

          {/* Screens */}
          <AnimatePresence mode="wait">
            {playState === "dashboard" && (
              <DashboardScreen
                key="dashboard"
                players={orderedPlayers}
                currentPlayer={currentPlayer}
                onPlay={() => setPlayState("turn")}
                onMissionGate={() => handleSelectChannel("mission-gate")}
                onOpenMaster={openMaster}
                roundsLeft={roundsLeft}
                onScores={() => setPlayState("scores")}
                onHistory={() => setPlayState("history")}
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
            {playState === "mission_update" && (
              <MissionUpdateScreen
                key="mission_update"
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
            {playState === "game_master" && masterId && turnsLeft !== null && (
              <GameMasterScreen
                key="game_master"
                masterId={masterId}
                players={orderedPlayers}
                currentIndex={currentTurnIndex}
                turnsLeft={turnsLeft}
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
        </Container>
      </Box>

      {/* Finish game dialog */}
      <Dialog open={confirmFinish} onClose={() => setConfirmFinish(false)}
        PaperProps={{ sx: { borderRadius: 2, p: 1 } }}>
        <DialogTitle fontWeight={700}>
          จบเกม?
        </DialogTitle>
        <DialogContent>
          <Typography>
            กด “การ์ดหมดแล้ว” เมื่อการ์ด Life Event บนกระดานหมด หรือ “หยุดเล่น” ถ้าอยากจบก่อนกำหนด
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={() => setConfirmFinish(false)} sx={{ color: "#7A6248" }}>
            ยกเลิก
          </Button>
          <Button variant="outlined" color="error" sx={{ borderRadius: "12px" }} onClick={() => handleEndGame("stopped")}>
            หยุดเล่น
          </Button>
          <Button variant="contained" color="error" sx={{ borderRadius: "12px" }} onClick={() => handleEndGame("cards")}>
            การ์ดหมดแล้ว
          </Button>
        </DialogActions>
      </Dialog>
    </PageTransition>
  );
}
