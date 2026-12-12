"use client";

import React, { createContext, useContext, useState, useCallback, type ReactNode } from "react";

// ─── Character Definitions ────────────────────────────────────────────────────

export interface CharacterDef {
  id: string;
  name: string;
  image: string;
  baseColor: string;
}

export const CHARACTERS: CharacterDef[] = [
  { id: "grandpa",  name: "A", image: "/characters/grandpa.png",  baseColor: "#7A9E7E" },
  { id: "grandma",  name: "B", image: "/characters/grandma.png",  baseColor: "#E8A030" },
  { id: "daughter", name: "C", image: "/characters/daughter.png", baseColor: "#D4607A" },
  { id: "mom",      name: "D", image: "/characters/mom.png",      baseColor: "#5BB8A8" },
  { id: "dad",      name: "E", image: "/characters/dad.png",      baseColor: "#4A7AAE" },
];

// ─── OEC Score (Openness / Empathy / Clarity) ─────────────────────────────────

export interface OCEScore {
  openness: number;  // 0-6
  empathy:  number;  // 0-6
  clarity:  number;  // 0-6
}

export const EMPTY_OCE = (): OCEScore => ({ openness: 0, empathy: 0, clarity: 0 });

export const OCE_META = {
  openness: { label: "การเปิดใจ",      labelEn: "Openness", icon: "💚", color: "#3D8B5E", bg: "#EAF7EE" },
  empathy:  { label: "ความเข้าอกเข้าใจ", labelEn: "Empathy",  icon: "💛", color: "#C07A1A", bg: "#FEF6E5" },
  clarity:  { label: "ความชัดเจนในตัวเอง", labelEn: "Clarity",  icon: "💙", color: "#2C6FAC", bg: "#E8F1FA" },
} as const;

// ─── Types ────────────────────────────────────────────────────────────────────

export type MissionType = "life-event" | "challenge" | "good-moments" | "pass-the-heart" | "coin";

// ─── Mission Types ────────────────────────────────────────────────────────────

export interface MissionGoalProgress {
  type: MissionType;
  target: number;
  progress: number;
}

export interface PlayerMission {
  missionId: string;
  label: string;
  goals: MissionGoalProgress[];
}

// ─── Channel Play Record ──────────────────────────────────────────────────────

export interface ChannelPlayRecord {
  playerId: string;
  channel: string;
  turnIndex: number;
  questionCode?: string;
  success?: boolean;         // for challenge: did it succeed?
  targetPlayerId?: string;   // for pass-the-heart: who was chosen?
}

import { JohariQuadrant } from "@/data/adaptationGuides";
import type { DoorThemeId, GameDoor, TraitId } from "@/data/doors";
import type { HintRecord } from "@/data/hints";
import type { LogEntry, LogEvent } from "@/data/gameLog";
import {
  ABILITY_USES_PER_ROUND, currentFinalRound, isRoundStart, settleAssists,
  type AbilityId, type AbilityRecord, type EndReason,
} from "@/data/finalPhase";

export interface GameRoom {
  id: string;
  playerCount: number;
  createdAt: number;
}

export interface PlayerExtras {
  id?: string;
  traits?: TraitId[];
  otherTrait?: string;
  doorId?: DoorThemeId;
}

export function makePlayerId(): string {
  return `player-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export interface JohariResults {
  openness: JohariQuadrant;
  empathy: JohariQuadrant;
  selfClarity: JohariQuadrant;
}

export interface Player {
  id: string;
  name: string;
  characterId: string;
  missions: PlayerMission[];     // 3 missions assigned at game start
  missionGatePassed: boolean;    // stays true, so the puzzle opens straight away next time
  exitedAt: number | null;       // when they left the maze; set means Game Master
  abilityUsesLeft: number;       // Game Master uses left this round
  stats: {
    questionsAnswered: number;
    oceTotal: OCEScore;           // running total of peer-given scores
    selfReflectionTags: string[]; // tags selected each turn
    passTokens: number;
  };
  peerCoins?: OCEScore;
  johariResults?: JohariResults;
  contextTag?: string;
  traits: TraitId[];             // registration questionnaire answers
  otherTrait?: string;           // free text for the "other" trait
  doorId?: DoorThemeId;          // private identity door
}

export interface QuestionResult {
  questionCode: string;
  playerId:     string;
  selfReflectionTag: string | null;
  oceScore:     OCEScore;         // peer scores for this turn
}

export type GamePhase = "setup" | "ordering" | "playing" | "finished";

interface GameState {
  room:             GameRoom | null;
  doors:            GameDoor[];   // full 2N set (identity + decoy), shuffled
  players:          Player[];
  turnOrder:        string[];
  currentTurnIndex: number;
  turnNumber:       number;     // turns played since the start, never wraps
  gamePhase:        GamePhase;
  questionHistory:  QuestionResult[];
  channelHistory:   ChannelPlayRecord[];  // tracks every channel play
  hintHistory:      HintRecord[];
  abilityHistory:   AbilityRecord[];
  finalPhaseStart:  number | null;  // turn number of the first exit
  endReason:        EndReason | null;
  gameLog:          LogEntry[];     // what happened, oldest first
  finalCoins:       Record<string, number>;  // counted on the board once the game is over
  oceTotal:         OCEScore;   // aggregate across all players/turns
  timeLimit:        number;     // minutes
  gameStartTime:    number | null;
}

export const isGameMaster = (player: Player): boolean => player.exitedAt !== null;

interface GameContextType extends GameState {
  addPlayer:         (name: string, characterId: string, extras?: PlayerExtras) => void;
  createRoom:        (room: GameRoom) => void;
  setDoors:          (doors: GameDoor[]) => void;
  removePlayer:      (id: string) => void;
  updatePlayer:      (id: string, updates: Partial<Pick<Player, "name" | "characterId">>) => void;
  setTurnOrder:      (order: string[]) => void;
  randomizeTurnOrder: () => void;
  setGamePhase:      (phase: GamePhase) => void;
  setTimeLimit:      (minutes: number) => void;
  setGameStartTime:  (time: number) => void;
  usePassToken:      (playerId: string) => void;
  nextTurn:          () => void;
  prevTurn:          () => void;
  getCurrentPlayer:  () => Player | null;
  recordTurnResult:  (result: QuestionResult) => void;
  endGame:           (reason: EndReason) => void;
  recordWrongGuess:  (playerId: string) => void;
  setFinalCoins:     (coins: Record<string, number>) => void;
  finishGame:        () => void;
  resetGame:         () => void;
  // ── Mission system ──
  assignMissions:        (playerId: string, missions: PlayerMission[]) => void;
  updateMissionProgress: (playerId: string, missionType: MissionType, delta?: number) => void;
  completeMissionGoals:  (playerId: string, missionType: MissionType, missionId?: string) => void;
  passMissionGate:       (playerId: string) => void;
  exitMaze:              (playerId: string) => void;
  addHint:               (hint: HintRecord) => void;
  spendAbility:          (playerId: string, ability: AbilityId, targetId: string) => void;
  getPlayerMissions:     (playerId: string) => PlayerMission[];
  checkAllMissionsComplete: (playerId: string) => boolean;
  recordChannelPlay:     (record: ChannelPlayRecord) => void;
  // ── Johari ──
  setPlayerJohariData:   (playerId: string, peerCoins: OCEScore, contextTag: string, johariResults: JohariResults) => void;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function addOCE(a: OCEScore, b: OCEScore): OCEScore {
  return {
    openness: a.openness + b.openness,
    empathy:  a.empathy  + b.empathy,
    clarity:  a.clarity  + b.clarity,
  };
}

const logged = (state: GameState, playerId: string, event: LogEvent): LogEntry[] =>
  [...state.gameLog, { ...event, playerId, turnNumber: state.turnNumber }];

function channelEvent(r: ChannelPlayRecord): LogEvent {
  switch (r.channel) {
    case "challenge-moments": return { type: "challenge", success: r.success ?? false };
    case "pass-the-heart":    return { type: "pass-the-heart", targetId: r.targetPlayerId, code: r.questionCode };
    case "good-moments":      return { type: "good-moments" };
    default:                  return { type: "life-event", code: r.questionCode };
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────

const GameContext = createContext<GameContextType | null>(null);

export function useGame(): GameContextType {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used within a GameProvider");
  return ctx;
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState>({
    room:             null,
    doors:            [],
    players:          [],
    turnOrder:        [],
    currentTurnIndex: 0,
    turnNumber:       1,
    gamePhase:        "setup",
    questionHistory:  [],
    channelHistory:   [],
    hintHistory:      [],
    abilityHistory:   [],
    finalPhaseStart:  null,
    endReason:        null,
    gameLog:          [],
    finalCoins:       {},
    oceTotal:         EMPTY_OCE(),
    timeLimit:        60,
    gameStartTime:    null,
  });

  const addPlayer = useCallback((name: string, characterId: string, extras: PlayerExtras = {}) => {
    setState((prev) => {
      if (prev.players.length >= 5) return prev;
      const char = CHARACTERS.find((c) => c.id === characterId) ?? CHARACTERS[prev.players.length % CHARACTERS.length];
      const newPlayer: Player = {
        id: extras.id ?? makePlayerId(),
        name,
        characterId: char.id,
        missions: [],
        missionGatePassed: false,
        exitedAt: null,
        abilityUsesLeft: 0,
        stats: {
          questionsAnswered: 0,
          oceTotal: EMPTY_OCE(),
          selfReflectionTags: [],
          passTokens: 2,
        },
        traits: extras.traits ?? [],
        otherTrait: extras.otherTrait,
        doorId: extras.doorId,
      };
      return { ...prev, players: [...prev.players, newPlayer] };
    });
  }, []);

  const createRoom = useCallback((room: GameRoom) => {
    setState((prev) => ({ ...prev, room }));
  }, []);

  const setDoors = useCallback((doors: GameDoor[]) => {
    setState((prev) => ({ ...prev, doors }));
  }, []);

  const removePlayer = useCallback((id: string) => {
    setState((prev) => ({ ...prev, players: prev.players.filter((p) => p.id !== id) }));
  }, []);

  const updatePlayer = useCallback(
    (id: string, updates: Partial<Pick<Player, "name" | "characterId">>) => {
      setState((prev) => ({
        ...prev,
        players: prev.players.map((p) => (p.id === id ? { ...p, ...updates } : p)),
      }));
    }, []);

  const setTurnOrder = useCallback((order: string[]) => {
    setState((prev) => ({ ...prev, turnOrder: order }));
  }, []);

  const randomizeTurnOrder = useCallback(() => {
    setState((prev) => {
      const ids = prev.players.map((p) => p.id);
      for (let i = ids.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [ids[i], ids[j]] = [ids[j], ids[i]];
      }
      return { ...prev, turnOrder: ids };
    });
  }, []);

  const setGamePhase    = useCallback((phase: GamePhase)    => setState((prev) => ({ ...prev, gamePhase: phase })), []);
  const setTimeLimit    = useCallback((minutes: number)     => setState((prev) => ({ ...prev, timeLimit: minutes })), []);
  const setGameStartTime = useCallback((time: number)       => setState((prev) => ({ ...prev, gameStartTime: time })), []);

  const usePassToken = useCallback((playerId: string) => {
    setState((prev) => ({
      ...prev,
      players: prev.players.map((p) =>
        p.id === playerId && p.stats.passTokens > 0
          ? { ...p, stats: { ...p.stats, passTokens: p.stats.passTokens - 1 } }
          : p
      ),
    }));
  }, []);

  const nextTurn = useCallback(() => {
    setState((prev) => {
      const count = prev.turnOrder.length;
      const turnNumber = prev.turnNumber + 1;
      const refill = prev.finalPhaseStart !== null && isRoundStart(prev.finalPhaseStart, turnNumber, count);
      return {
        ...prev,
        currentTurnIndex: (prev.currentTurnIndex + 1) % count,
        turnNumber,
        // Whoever just played is still inside, or their help was settled in exitMaze
        abilityHistory: settleAssists(prev.abilityHistory, prev.turnOrder[prev.currentTurnIndex], "stayed"),
        players: refill
          ? prev.players.map((p) => (isGameMaster(p) ? { ...p, abilityUsesLeft: ABILITY_USES_PER_ROUND } : p))
          : prev.players,
      };
    });
  }, []);

  const prevTurn = useCallback(() => {
    setState((prev) => ({
      ...prev,
      currentTurnIndex:
        prev.currentTurnIndex === 0 ? prev.turnOrder.length - 1 : prev.currentTurnIndex - 1,
    }));
  }, []);

  const getCurrentPlayer = useCallback((): Player | null => {
    const id = state.turnOrder[state.currentTurnIndex];
    return state.players.find((p) => p.id === id) ?? null;
  }, [state.turnOrder, state.currentTurnIndex, state.players]);

  const recordTurnResult = useCallback((result: QuestionResult) => {
    setState((prev) => ({
      ...prev,
      questionHistory: [...prev.questionHistory, result],
      oceTotal: addOCE(prev.oceTotal, result.oceScore),
      players: prev.players.map((p) =>
        p.id === result.playerId
          ? {
              ...p,
              stats: {
                ...p.stats,
                questionsAnswered: p.stats.questionsAnswered + 1,
                oceTotal: addOCE(p.stats.oceTotal, result.oceScore),
                selfReflectionTags: result.selfReflectionTag
                  ? [...p.stats.selfReflectionTags, result.selfReflectionTag]
                  : p.stats.selfReflectionTags,
              },
            }
          : p
      ),
    }));
  }, []);

  const endGame = useCallback((reason: EndReason) => {
    setState((prev) => ({
      ...prev,
      endReason: prev.endReason ?? reason,
      abilityHistory: settleAssists(prev.abilityHistory, null, "stayed"),
    }));
  }, []);

  const recordWrongGuess = useCallback((playerId: string) => {
    setState((prev) => ({ ...prev, gameLog: logged(prev, playerId, { type: "wrong-guess" }) }));
  }, []);

  const setFinalCoins = useCallback((finalCoins: Record<string, number>) => {
    setState((prev) => ({ ...prev, finalCoins }));
  }, []);

  const finishGame = useCallback(() => {
    setState((prev) => ({ ...prev, gamePhase: "finished" }));
  }, []);

  const resetGame = useCallback(() => {
    setState({
      room: null, doors: [],
      players: [], turnOrder: [], currentTurnIndex: 0, turnNumber: 1,
      gamePhase: "setup", questionHistory: [], channelHistory: [], hintHistory: [], abilityHistory: [],
      finalPhaseStart: null, endReason: null, gameLog: [], finalCoins: {},
      oceTotal: EMPTY_OCE(),
      timeLimit: 60, gameStartTime: null,
    });
  }, []);

  // ── Mission System Functions ──────────────────────────────────────────────

  const assignMissions = useCallback((playerId: string, missions: PlayerMission[]) => {
    setState((prev) => ({
      ...prev,
      players: prev.players.map((p) =>
        p.id === playerId ? { ...p, missions } : p
      ),
    }));
  }, []);

  const updateMissionProgress = useCallback((playerId: string, missionType: MissionType, delta: number = 1) => {
    setState((prev) => ({
      ...prev,
      players: prev.players.map((p) => {
        if (p.id !== playerId) return p;
        return {
          ...p,
          missions: p.missions.map((m) => ({
            ...m,
            goals: m.goals.map((g) =>
              g.type === missionType
                ? { ...g, progress: Math.max(0, g.progress + delta) }
                : g
            ),
          })),
        };
      }),
    }));
  }, []);

  // Heart Coins are kept on the board, so players tell the app when a goal was paid off
  // or, for coin goals, when they hold enough.
  const completeMissionGoals = useCallback((playerId: string, missionType: MissionType, missionId?: string) => {
    setState((prev) => ({
      ...prev,
      players: prev.players.map((p) =>
        p.id !== playerId ? p : {
          ...p,
          missions: p.missions.map((m) =>
            missionId && m.missionId !== missionId ? m : {
              ...m,
              goals: m.goals.map((g) =>
                g.type === missionType ? { ...g, progress: Math.max(g.progress, g.target) } : g
              ),
            }
          ),
        }
      ),
    }));
  }, []);

  const passMissionGate = useCallback((playerId: string) => {
    setState((prev) => ({
      ...prev,
      players: prev.players.map((p) => (p.id === playerId ? { ...p, missionGatePassed: true } : p)),
    }));
  }, []);

  const exitMaze = useCallback((playerId: string) => {
    const now = Date.now();
    setState((prev) => ({
      ...prev,
      finalPhaseStart: prev.finalPhaseStart ?? prev.turnNumber,
      gameLog: logged(prev, playerId, { type: "exit" }),
      abilityHistory: settleAssists(prev.abilityHistory, playerId, "helped"),
      players: prev.players.map((p) =>
        p.id === playerId && !isGameMaster(p)
          ? { ...p, exitedAt: now, abilityUsesLeft: ABILITY_USES_PER_ROUND }
          : p
      ),
    }));
  }, []);

  const addHint = useCallback((hint: HintRecord) => {
    setState((prev) => ({ ...prev, hintHistory: [...prev.hintHistory, hint] }));
  }, []);

  const spendAbility = useCallback((playerId: string, ability: AbilityId, targetId: string) => {
    setState((prev) => {
      const master = prev.players.find((p) => p.id === playerId);
      if (!master || !isGameMaster(master) || master.abilityUsesLeft <= 0 || prev.finalPhaseStart === null) return prev;
      const round = currentFinalRound(prev.finalPhaseStart, prev.turnNumber, prev.turnOrder.length);
      return {
        ...prev,
        abilityHistory: [...prev.abilityHistory, { playerId, ability, targetId, round, outcome: "pending", points: 0 }],
        gameLog: logged(prev, playerId, { type: "ability", ability, targetId }),
        players: prev.players.map((p) =>
          p.id === playerId ? { ...p, abilityUsesLeft: p.abilityUsesLeft - 1 } : p
        ),
      };
    });
  }, []);

  const getPlayerMissions = useCallback((playerId: string): PlayerMission[] => {
    const player = state.players.find((p) => p.id === playerId);
    return player?.missions ?? [];
  }, [state.players]);

  const checkAllMissionsComplete = useCallback((playerId: string): boolean => {
    const player = state.players.find((p) => p.id === playerId);
    if (!player || player.missions.length === 0) return false;
    return player.missions.every((m) =>
      m.goals.every((g) => g.progress >= g.target)
    );
  }, [state.players]);

  const recordChannelPlay = useCallback((record: ChannelPlayRecord) => {
    setState((prev) => ({
      ...prev,
      channelHistory: [...prev.channelHistory, record],
      gameLog: logged(prev, record.playerId, channelEvent(record)),
    }));
  }, []);

  const setPlayerJohariData = useCallback((playerId: string, peerCoins: OCEScore, contextTag: string, johariResults: JohariResults) => {
    setState((prev) => ({
      ...prev,
      players: prev.players.map((p) =>
        p.id === playerId ? { ...p, peerCoins, contextTag, johariResults } : p
      ),
    }));
  }, []);

  return (
    <GameContext.Provider value={{
      ...state,
      addPlayer, removePlayer, updatePlayer,
      createRoom, setDoors,
      setTurnOrder, randomizeTurnOrder,
      setGamePhase, setTimeLimit, setGameStartTime,
      usePassToken, nextTurn, prevTurn, getCurrentPlayer,
      recordTurnResult, endGame, recordWrongGuess, setFinalCoins, finishGame, resetGame,
      assignMissions,
      updateMissionProgress,
      completeMissionGoals,
      passMissionGate,
      exitMaze,
      addHint,
      spendAbility,
      getPlayerMissions,
      checkAllMissionsComplete,
      recordChannelPlay,
      setPlayerJohariData,
    }}>
      {children}
    </GameContext.Provider>
  );
}
