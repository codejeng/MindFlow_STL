"use client";

import React, { createContext, useContext, useCallback, type ReactNode } from "react";
import { clearPersistedState, usePersistedState } from "@/hooks/usePersistedState";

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

// ─── Types ────────────────────────────────────────────────────────────────────

export type MissionType = "life-event" | "challenge" | "good-moments" | "coin";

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
  success?: boolean;         // for challenge: did it succeed?
}

import type { DoorThemeId, GameDoor, TraitId } from "@/data/doors";
import type { HintRecord } from "@/data/hints";
import type { LogEntry, LogEvent } from "@/data/gameLog";
import type { GrowthPlan, ScoreSheet } from "@/data/reflection";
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

export interface Player {
  id: string;
  name: string;
  characterId: string;
  missions: PlayerMission[];     // 3 missions assigned at game start
  missionGatePassed: boolean;    // stays true, so the puzzle opens straight away next time
  exitedAt: number | null;       // when they left the maze; set means Game Master
  abilityUsesLeft: number;       // Game Master uses left this round
  traits: TraitId[];             // registration questionnaire answers
  otherTrait?: string;           // free text for the "other" trait
  doorId?: DoorThemeId;          // private identity door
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
  channelHistory:   ChannelPlayRecord[];  // tracks every channel play
  hintHistory:      HintRecord[];
  abilityHistory:   AbilityRecord[];
  finalPhaseStart:  number | null;  // turn number of the first exit
  endReason:        EndReason | null;
  gameLog:          LogEntry[];     // what happened, oldest first
  finalCoins:       Record<string, number>;  // counted on the board once the game is over
  scoreSheets:      ScoreSheet[];   // copied from the paper sheets after the game
  growthPlans:      Record<string, GrowthPlan>;
  timeLimit:        number;     // minutes
  gameStartTime:    number | null;
}

const NEW_GAME: GameState = {
  room:             null,
  doors:            [],
  players:          [],
  turnOrder:        [],
  currentTurnIndex: 0,
  turnNumber:       1,
  gamePhase:        "setup",
  channelHistory:   [],
  hintHistory:      [],
  abilityHistory:   [],
  finalPhaseStart:  null,
  endReason:        null,
  gameLog:          [],
  finalCoins:       {},
  scoreSheets:      [],
  growthPlans:      {},
  timeLimit:        60,
  gameStartTime:    null,
};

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
  nextTurn:          () => void;
  prevTurn:          () => void;
  getCurrentPlayer:  () => Player | null;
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
  // ── Reflection ──
  saveScoreSheet:        (sheet: ScoreSheet) => void;
  saveGrowthPlan:        (playerId: string, plan: GrowthPlan) => void;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const logged = (state: GameState, playerId: string, event: LogEvent): LogEntry[] =>
  [...state.gameLog, { ...event, playerId, turnNumber: state.turnNumber }];

function channelEvent(r: ChannelPlayRecord): LogEvent {
  switch (r.channel) {
    case "challenge-moments": return { type: "challenge", success: r.success ?? false };
    case "good-moments":      return { type: "good-moments" };
    default:                  return { type: "life-event" };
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
  const [state, setState] = usePersistedState<GameState>("game", NEW_GAME);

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
        traits: extras.traits ?? [],
        otherTrait: extras.otherTrait,
        doorId: extras.doorId,
      };
      return { ...prev, players: [...prev.players, newPlayer] };
    });
  }, [setState]);

  const createRoom = useCallback((room: GameRoom) => {
    setState((prev) => ({ ...prev, room }));
  }, [setState]);

  const setDoors = useCallback((doors: GameDoor[]) => {
    setState((prev) => ({ ...prev, doors }));
  }, [setState]);

  const removePlayer = useCallback((id: string) => {
    setState((prev) => ({ ...prev, players: prev.players.filter((p) => p.id !== id) }));
  }, [setState]);

  const updatePlayer = useCallback(
    (id: string, updates: Partial<Pick<Player, "name" | "characterId">>) => {
      setState((prev) => ({
        ...prev,
        players: prev.players.map((p) => (p.id === id ? { ...p, ...updates } : p)),
      }));
    }, [setState]);

  const setTurnOrder = useCallback((order: string[]) => {
    setState((prev) => ({ ...prev, turnOrder: order }));
  }, [setState]);

  const randomizeTurnOrder = useCallback(() => {
    setState((prev) => {
      const ids = prev.players.map((p) => p.id);
      for (let i = ids.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [ids[i], ids[j]] = [ids[j], ids[i]];
      }
      return { ...prev, turnOrder: ids };
    });
  }, [setState]);

  const setGamePhase    = useCallback((phase: GamePhase)    => setState((prev) => ({ ...prev, gamePhase: phase })), [setState]);
  const setTimeLimit    = useCallback((minutes: number)     => setState((prev) => ({ ...prev, timeLimit: minutes })), [setState]);
  const setGameStartTime = useCallback((time: number)       => setState((prev) => ({ ...prev, gameStartTime: time })), [setState]);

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
  }, [setState]);

  const prevTurn = useCallback(() => {
    setState((prev) => ({
      ...prev,
      currentTurnIndex:
        prev.currentTurnIndex === 0 ? prev.turnOrder.length - 1 : prev.currentTurnIndex - 1,
    }));
  }, [setState]);

  const getCurrentPlayer = useCallback((): Player | null => {
    const id = state.turnOrder[state.currentTurnIndex];
    return state.players.find((p) => p.id === id) ?? null;
  }, [state.turnOrder, state.currentTurnIndex, state.players]);

  const endGame = useCallback((reason: EndReason) => {
    setState((prev) => ({
      ...prev,
      endReason: prev.endReason ?? reason,
      abilityHistory: settleAssists(prev.abilityHistory, null, "stayed"),
    }));
  }, [setState]);

  const recordWrongGuess = useCallback((playerId: string) => {
    setState((prev) => ({ ...prev, gameLog: logged(prev, playerId, { type: "wrong-guess" }) }));
  }, [setState]);

  const setFinalCoins = useCallback((finalCoins: Record<string, number>) => {
    setState((prev) => ({ ...prev, finalCoins }));
  }, [setState]);

  const finishGame = useCallback(() => {
    setState((prev) => ({ ...prev, gamePhase: "finished" }));
  }, [setState]);

  // Also forgets which screen every page was on
  const resetGame = useCallback(() => clearPersistedState(), []);

  // ── Mission System Functions ──────────────────────────────────────────────

  const assignMissions = useCallback((playerId: string, missions: PlayerMission[]) => {
    setState((prev) => ({
      ...prev,
      players: prev.players.map((p) =>
        p.id === playerId ? { ...p, missions } : p
      ),
    }));
  }, [setState]);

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
  }, [setState]);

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
  }, [setState]);

  const passMissionGate = useCallback((playerId: string) => {
    setState((prev) => ({
      ...prev,
      players: prev.players.map((p) => (p.id === playerId ? { ...p, missionGatePassed: true } : p)),
    }));
  }, [setState]);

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
  }, [setState]);

  const addHint = useCallback((hint: HintRecord) => {
    setState((prev) => ({ ...prev, hintHistory: [...prev.hintHistory, hint] }));
  }, [setState]);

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
  }, [setState]);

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
  }, [setState]);

  const saveScoreSheet = useCallback((sheet: ScoreSheet) => {
    setState((prev) => ({
      ...prev,
      scoreSheets: [
        ...prev.scoreSheets.filter((s) => s.evaluatorId !== sheet.evaluatorId || s.targetId !== sheet.targetId),
        sheet,
      ],
    }));
  }, [setState]);

  const saveGrowthPlan = useCallback((playerId: string, plan: GrowthPlan) => {
    setState((prev) => ({ ...prev, growthPlans: { ...prev.growthPlans, [playerId]: plan } }));
  }, [setState]);

  return (
    <GameContext.Provider value={{
      ...state,
      addPlayer, removePlayer, updatePlayer,
      createRoom, setDoors,
      setTurnOrder, randomizeTurnOrder,
      setGamePhase, setTimeLimit, setGameStartTime,
      nextTurn, prevTurn, getCurrentPlayer,
      endGame, recordWrongGuess, setFinalCoins, finishGame, resetGame,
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
      saveScoreSheet,
      saveGrowthPlan,
    }}>
      {children}
    </GameContext.Provider>
  );
}
