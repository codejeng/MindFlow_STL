"use client";

import { useState, useCallback } from "react";
import { Box, Typography, Button, Container, Chip, Dialog, DialogTitle, DialogContent, DialogActions } from "@mui/material";
import { AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useGame, isGameMaster, CHARACTERS, EMPTY_OCE, type OCEScore, type MissionType } from "@/context/GameContext";
import { getQuestionByCode } from "@/data/questions";
import type { LifeEventPrefix, Question } from "@/data/questions";
import { isGuessCorrect, type DoorGuess } from "@/data/doors";
import PageTransition from "@/components/common/PageTransition";
import CSSParticles from "@/components/common/CSSParticles";
import DashboardScreen from "./components/DashboardScreen";
import MissionGateScreen from "./components/MissionGateScreen";
import DoorPuzzleScreen from "./components/DoorPuzzleScreen";
import PuzzleResultScreen from "./components/PuzzleResultScreen";
import GameMasterScreen from "./components/GameMasterScreen";
import TurnStartScreen from "./components/TurnStartScreen";
import LobbyScreen from "./components/LobbyScreen";
import ScenarioScreen from "./components/ScenarioScreen";
import ReflectionScreen from "./components/ReflectionScreen";
import WaitingScreen from "./components/WaitingScreen";
import ScoreScreen from "./components/ScoreScreen";
import SavedSuccessScreen from "./components/SavedSuccessScreen";
import MissionUpdateScreen, { type CoinNote } from "./components/MissionUpdateScreen";
import OpinionScreen from "./components/OpinionScreen";
import PassTheHeartActionScreen from "./components/PassTheHeartActionScreen";
import FinalReflectionScreen from "./components/FinalReflectionScreen";
import StopCircleRoundedIcon from "@mui/icons-material/StopCircleRounded";
import GoodMomentActionScreen from "./components/GoodMomentActionScreen";
import ChallengeMomentActionScreen from "./components/ChallengeMomentActionScreen";
import TargetPlayerSelectScreen from "./components/TargetPlayerSelectScreen";

type PlayState =
  | "dashboard" | "turn" | "lobby" | "scenario" | "opinion" | "reflection" | "waiting" | "score" | "saved"
  | "pass_the_heart_action" | "mission_update" | "pass_the_heart_target"
  | "good_moment_action" | "challenge_moment_action"
  | "mission_gate" | "door_puzzle" | "puzzle_result" | "game_master"
  | "final_reflection";

const BG = "#FDF6EE";
const PRIMARY = "#5A7A65";

// Map channel IDs to mission types for tracking
const CHANNEL_TO_MISSION: Record<string, MissionType> = {
  "life-event": "life-event",
  "good-moments": "good-moments",
  "challenge-moments": "challenge",
  "pass-the-heart": "pass-the-heart",
};

export default function PlayPage() {
  const router = useRouter();
  const {
    players, turnOrder, currentTurnIndex,
    nextTurn, getCurrentPlayer, recordTurnResult, finishGame,
    updateMissionProgress,
    recordChannelPlay,
    doors, passMissionGate, exitMaze,
  } = useGame();

  const [playState, setPlayState]         = useState<PlayState>("dashboard");
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [selectedChannel, setSelectedChannel] = useState<string | null>(null);
  const [cardPrefix, setCardPrefix]       = useState<LifeEventPrefix | null>(null);
  const [selectedNumberStr, setSelectedNumberStr] = useState("");
  const [inputError, setInputError]       = useState("");
  const [selectedTag, setSelectedTag]     = useState<string | null>(null);
  const [oceScore, setOceScore]           = useState<OCEScore>(EMPTY_OCE());
  const [confirmFinish, setConfirmFinish] = useState(false);
  const [finalReflectIndex, setFinalReflectIndex] = useState(0);
  const [targetUpdatePlayerId, setTargetUpdatePlayerId] = useState<string | null>(null);
  const [coinNote, setCoinNote] = useState<CoinNote | null>(null);

  const [puzzleCorrect, setPuzzleCorrect] = useState(false);
  const [masterId, setMasterId] = useState<string | null>(null);

  const currentPlayer = getCurrentPlayer();
  const orderedPlayers = turnOrder
    .map((id) => players.find((p) => p.id === id))
    .filter((p) => p !== undefined);
  const everyoneOut = players.every(isGameMaster);
  const master = players.find((p) => p.id === masterId);
  const char = CHARACTERS.find((c) => c.id === currentPlayer?.characterId);

  // Player selected a channel
  const handleSelectChannel = useCallback((channelId: string) => {
    setSelectedChannel(channelId);
    const ch = channelId;
    if (ch === "mission-gate") {
      setPlayState("mission_gate");
    } else if (ch === "good-moments") {
      setPlayState("good_moment_action");
    } else if (ch === "challenge-moments") {
      setPlayState("challenge_moment_action");
    } else if (ch === "pass-the-heart") {
      setPlayState("pass_the_heart_target");
    } else {
      // life-event goes through lobby for card code entry
      setCardPrefix(null);
      setPlayState("lobby");
    }
  }, []);

  const handleCodeSubmit = useCallback(() => {
    if (!cardPrefix) { setInputError("กรุณาเลือกตัวอักษรบนการ์ด"); return; }
    if (selectedNumberStr.length !== 2) { setInputError("กรุณาใส่ตัวเลข 2 หลัก"); return; }

    const fullCode = `${cardPrefix}${selectedNumberStr}`;
    const q = getQuestionByCode(fullCode);
    if (!q) { setInputError("ไม่พบรหัส " + fullCode); return; }

    setCurrentQuestion(q);
    setInputError("");
    setPlayState("scenario");
  }, [cardPrefix, selectedNumberStr]);

  // Handle finishing a turn with mission progress tracking
  const handleFinishTurnWithTracking = useCallback(() => {
    if (!currentPlayer || !selectedChannel) return;

    let effectiveChannel = selectedChannel;

    if (selectedChannel === "life-event" && targetUpdatePlayerId) {
      effectiveChannel = "pass-the-heart"; // The active player technically played Pass the Heart
    }

    const missionType = CHANNEL_TO_MISSION[effectiveChannel];

    // Record channel play for ACTIVE player
    recordChannelPlay({
      playerId: currentPlayer.id,
      channel: effectiveChannel,
      turnIndex: currentTurnIndex,
      questionCode: currentQuestion?.code,
    });

    // Update mission progress for ACTIVE player based on effective channel
    if (missionType) {
      updateMissionProgress(currentPlayer.id, missionType);
    }

    // Channel-specific bonuses
    if (effectiveChannel === "good-moments") {
      setCoinNote({ text: `${currentPlayer.name} รับ 1 เหรียญจากกองกลาง`, gain: true });
    } else {
      setCoinNote(null);
    }

    // Record question result if life-event
    if (selectedChannel === "life-event" && currentQuestion) {
      const actualPlayerId = targetUpdatePlayerId || currentPlayer.id;
      recordTurnResult({
        questionCode: currentQuestion.code,
        playerId: actualPlayerId,
        selfReflectionTag: selectedTag,
        oceScore,
      });

      // If it was triggered by Pass The Heart, TARGET player gets "life-event" mission progress!
      if (targetUpdatePlayerId) {
        updateMissionProgress(targetUpdatePlayerId, "life-event");
      }
    }

    // Reset state and advance to mission update screen
    setSelectedNumberStr("");
    setCurrentQuestion(null);
    setSelectedTag(null);
    setSelectedChannel(null);
    setOceScore(EMPTY_OCE());
    setTargetUpdatePlayerId(null);
    setPlayState("mission_update");
  }, [currentPlayer, selectedChannel, currentQuestion, selectedTag, oceScore,
      recordTurnResult, updateMissionProgress,
      recordChannelPlay, currentTurnIndex, targetUpdatePlayerId]);

  // Handle challenge result (success/fail)
  const handleChallengeResult = useCallback((success: boolean) => {
    if (!currentPlayer) return;

    recordChannelPlay({
      playerId: currentPlayer.id,
      channel: "challenge-moments",
      turnIndex: currentTurnIndex,
      questionCode: currentQuestion?.code,
      success,
    });

    if (success) {
      // Update mission progress for challenge
      updateMissionProgress(currentPlayer.id, "challenge");
      setCoinNote({ text: "ทุกคนรับคนละ 2 เหรียญจากกองกลาง", gain: true });
    } else {
      setCoinNote({ text: "ทุกคนคืนคนละ 1 เหรียญเข้ากองกลาง", gain: false });
    }

    // Reset state and advance to mission update screen
    setSelectedNumberStr("");
    setCurrentQuestion(null);
    setSelectedTag(null);
    setSelectedChannel(null);
    setOceScore(EMPTY_OCE());
    setTargetUpdatePlayerId(null);
    setPlayState("mission_update");
  }, [currentPlayer, currentQuestion, currentTurnIndex,
      updateMissionProgress, recordChannelPlay]);

  // Handle pass the heart target selection
  const handlePassTheHeartTargetSelected = useCallback((targetPlayerId: string) => {
    if (!currentPlayer) return;
    
    // We record the target, then pretend we are doing a Life Event
    setTargetUpdatePlayerId(targetPlayerId);
    setSelectedChannel("life-event"); // Switch channel so they play Life Event
    setCardPrefix(null);
    setPlayState("lobby");
  }, [currentPlayer]);

  // Good Moments simple finish
  const handleGoodMomentFinish = useCallback(() => {
    if (!currentPlayer) return;
    recordChannelPlay({ playerId: currentPlayer.id, channel: "good-moments", turnIndex: currentTurnIndex });
    updateMissionProgress(currentPlayer.id, "good-moments");
    setCoinNote({ text: `${currentPlayer.name} รับ 1 เหรียญจากกองกลาง`, gain: true });
    setPlayState("mission_update");
  }, [currentPlayer, currentTurnIndex, updateMissionProgress, recordChannelPlay]);

  const handleFinishPassTheHeart = useCallback(() => {
    setSelectedNumberStr("");
    setCurrentQuestion(null);
    setSelectedTag(null);
    setSelectedChannel(null);
    setOceScore(EMPTY_OCE());
    setPlayState("mission_update");
  }, []);

  // Every finished turn lands back on the dashboard with the next player up
  const endTurn = useCallback(() => {
    setSelectedChannel(null);
    setPlayState("dashboard");
    nextTurn();
  }, [nextTurn]);

  const handleGateCleared = useCallback(() => {
    if (!currentPlayer) return;
    passMissionGate(currentPlayer.id);
    setPlayState("door_puzzle");
  }, [currentPlayer, passMissionGate]);

  const handleGuess = useCallback((guess: DoorGuess) => {
    if (!currentPlayer) return;
    const correct = isGuessCorrect(doors, guess);
    if (correct) exitMaze(currentPlayer.id);
    setPuzzleCorrect(correct);
    setPlayState("puzzle_result");
  }, [currentPlayer, doors, exitMaze]);

  const handleResultNext = useCallback(() => {
    if (puzzleCorrect && everyoneOut) {
      setFinalReflectIndex(0);
      setPlayState("final_reflection");
      return;
    }
    endTurn();
    if (puzzleCorrect && currentPlayer) {
      setMasterId(currentPlayer.id);
      setPlayState("game_master");
    }
  }, [puzzleCorrect, everyoneOut, currentPlayer, endTurn]);

  const openMaster = useCallback((playerId: string) => {
    setMasterId(playerId);
    setPlayState("game_master");
  }, []);

  const adjustScore = useCallback((key: keyof OCEScore, delta: number) => {
    setOceScore((prev) => ({ ...prev, [key]: Math.max(0, Math.min(6, prev[key] + delta)) }));
  }, []);

  const handleEndGame = useCallback(() => {
    setConfirmFinish(false);
    setFinalReflectIndex(0);
    setPlayState("final_reflection");
  }, []);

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

  // Determine the correct flow after scenario based on channel
  const getPostScenarioAction = () => {
    if (selectedChannel === "life-event") {
      return () => setPlayState("opinion");
    }
    if (selectedChannel === "challenge-moments") {
      // Go to challenge result YES/NO
      return () => setPlayState("waiting"); // reuse waiting as challenge result
    }
    if (selectedChannel === "pass-the-heart") {
      // Go to player picker (reuse waiting screen concept)
      return () => setPlayState("waiting");
    }
    // good-moments: simple flow, just finish
    return () => setPlayState("waiting");
  };

  return (
    <PageTransition>
      <Box sx={{ minHeight: "100vh", background: BG, pb: 6, position: "relative", overflowX: "hidden" }}>
        <CSSParticles />
        <Container maxWidth="sm" sx={{ py: 3, position: "relative", zIndex: 1 }}>

          {/* Top Bar */}
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
            <Chip
              label={`เทิร์น ${currentTurnIndex + 1} / ${turnOrder.length}`}
              sx={{ backgroundColor: PRIMARY, color: "white", fontWeight: 600 }}
            />
            <Button
              variant="outlined" color="error" size="small"
              startIcon={<StopCircleRoundedIcon />}
              onClick={() => setConfirmFinish(true)}
              sx={{ borderRadius: 2 }}
            >
              จบเกม
            </Button>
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
            {playState === "lobby" && (
              <LobbyScreen
                key="lobby"
                channelName={
                  selectedChannel === "life-event" ? "Life Event"
                  : selectedChannel === "good-moments" ? "Good Moments"
                  : selectedChannel === "challenge-moments" ? "Challenge Moments"
                  : selectedChannel === "pass-the-heart" ? "Pass The Heart"
                  : "Mission Gate"
                }
                prefix={cardPrefix}
                onPrefixChange={setCardPrefix}
                selectedNumberStr={selectedNumberStr}
                setSelectedNumberStr={setSelectedNumberStr}
                inputError={inputError}
                setInputError={setInputError}
                onSubmit={handleCodeSubmit}
                onBack={() => { setSelectedNumberStr(""); setInputError(""); setPlayState("turn"); }}
              />
            )}
            {playState === "scenario" && currentQuestion && (
              <ScenarioScreen
                key="scenario"
                question={currentQuestion}
                channelName={
                  selectedChannel === "life-event" ? "Life Event"
                  : selectedChannel === "good-moments" ? "Good Moments"
                  : selectedChannel === "challenge-moments" ? "Challenge Moments"
                  : selectedChannel === "pass-the-heart" ? "Pass The Heart"
                  : "Mission Gate"
                }
                onBack={() => setPlayState("lobby")}
                onConfirm={getPostScenarioAction()}
                channel={selectedChannel ?? undefined}
                players={players}
                currentPlayerId={targetUpdatePlayerId || currentPlayer.id}
                onChallengeResult={handleChallengeResult}
                onPassTheHeartTarget={() => {}} // Deprecated
                onSimpleFinish={handleFinishTurnWithTracking}
              />
            )}
            {playState === "opinion" && (
              <OpinionScreen
                key="opinion"
                onBack={() => setPlayState("scenario")}
                onNext={() => setPlayState("reflection")}
              />
            )}
            {playState === "reflection" && currentQuestion && (
              <ReflectionScreen
                key="reflection"
                selectedTag={selectedTag}
                setSelectedTag={setSelectedTag}
                onBack={() => setPlayState("opinion")}
                onConfirm={() => setPlayState("waiting")}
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
            {playState === "pass_the_heart_target" && (
              <TargetPlayerSelectScreen
                key="pass_the_heart_target"
                currentPlayer={currentPlayer}
                players={players}
                onSelectTarget={handlePassTheHeartTargetSelected}
                onBack={() => setPlayState("turn")}
              />
            )}
            {playState === "pass_the_heart_action" && currentQuestion && (
              <PassTheHeartActionScreen
                key="pass_the_heart_action"
                question={currentQuestion}
                currentPlayer={currentPlayer}
                targetPlayer={players.find((p) => p.id === targetUpdatePlayerId)}
                onBack={() => setPlayState("scenario")}
                onNext={handleFinishPassTheHeart}
              />
            )}
            {playState === "waiting" && (
              <WaitingScreen
                key="waiting"
                onBack={() => setPlayState("reflection")}
                onDone={() => setPlayState("score")}
              />
            )}
            {playState === "score" && (
              <ScoreScreen
                key="score"
                oceScore={oceScore}
                adjustScore={adjustScore}
                onBack={() => setPlayState("waiting")}
                onSave={() => setPlayState("saved")}
              />
            )}
            {playState === "saved" && (
              <SavedSuccessScreen
                key="saved"
                onBack={() => setPlayState("score")}
                onDone={handleFinishTurnWithTracking}
              />
            )}
            {playState === "mission_update" && (
              <MissionUpdateScreen
                key="mission_update"
                targetPlayerId={targetUpdatePlayerId ?? undefined}
                coinNote={coinNote}
                onNext={() => {
                  setTargetUpdatePlayerId(null);
                  setCoinNote(null);
                  endTurn();
                }}
              />
            )}
            {playState === "mission_gate" && (
              <MissionGateScreen
                key="mission_gate"
                player={currentPlayer}
                onBack={() => { setPlayState("dashboard"); setSelectedChannel(null); }}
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
                everyoneOut={everyoneOut}
                onNext={handleResultNext}
              />
            )}
            {playState === "game_master" && master && (
              <GameMasterScreen
                key="game_master"
                master={master}
                players={orderedPlayers}
                onDone={() => setPlayState("dashboard")}
              />
            )}
            {playState === "final_reflection" && players[finalReflectIndex] && (
              <FinalReflectionScreen
                key={`final_reflection_${finalReflectIndex}`}
                players={players}
                answeringPlayer={players[finalReflectIndex]}
                onBack={() => {
                  if (finalReflectIndex > 0) {
                    setFinalReflectIndex((prev) => prev - 1);
                  } else {
                    setPlayState(everyoneOut ? "puzzle_result" : "dashboard");
                  }
                }}
                onDone={() => {
                  if (finalReflectIndex < players.length - 1) {
                    setFinalReflectIndex((prev) => prev + 1);
                  } else {
                    handleFinalFinish();
                  }
                }}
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
            จบเกมตอนนี้แล้วไปที่คำถามสุดท้ายและหน้าสรุปผล
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={() => setConfirmFinish(false)} sx={{ color: "#7A6248" }}>
            ยกเลิก
          </Button>
          <Button variant="contained" color="error" sx={{ borderRadius: 2 }}
            onClick={handleEndGame}>
            จบเกม
          </Button>
        </DialogActions>
      </Dialog>
    </PageTransition>
  );
}
