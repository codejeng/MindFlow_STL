"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import ClientOnly from "@/components/common/ClientOnly";
import { usePersistedState } from "@/hooks/usePersistedState";
import { useGame, makePlayerId, CHARACTERS } from "@/context/GameContext";
import { pickIdentityDoor, buildGameDoors, makeRoomId, type DoorThemeId } from "@/data/doors";
import RoomStep from "./components/RoomStep";
import RegisterStep, { type PlayerDraft } from "./components/RegisterStep";
import DoorRevealStep from "./components/DoorRevealStep";
import HandoffStep from "./components/HandoffStep";
import ReadyStep from "./components/ReadyStep";

function emptyDraft(usedCharacterIds: string[]): PlayerDraft {
  const free = CHARACTERS.find((c) => !usedCharacterIds.includes(c.id)) ?? CHARACTERS[0];
  return { name: "", characterId: free.id, traits: [], otherTrait: "" };
}

type Step = "room" | "register" | "door" | "handoff" | "ready";

interface PendingPlayer extends PlayerDraft {
  id: string;
  doorId: DoorThemeId;
}

// ─── Pre-Game: create room → pass-the-phone registration → door reveal → ready ──
//
// Every step lives on this one route so the browser back button can never land
// on a previous player's door reveal. A door is visible only on the "door" step
// directly after that player submits their form.

function Setup() {
  const router = useRouter();
  const {
    room, players, doors,
    resetGame, createRoom, addPlayer, setDoors, setTurnOrder, setGamePhase,
  } = useGame();

  const [step, setStep]               = usePersistedState<Step>("setup.step", "room");
  const [playerCount, setPlayerCount] = usePersistedState("setup.playerCount", 4);
  const [index, setIndex]             = usePersistedState("setup.index", 0);
  const [draft, setDraft]             = usePersistedState<PlayerDraft>("setup.draft", () => emptyDraft([]));
  const [pending, setPending]         = usePersistedState<PendingPlayer | null>("setup.pending", null);

  const total = room?.playerCount ?? playerCount;

  const handleCreateRoom = () => {
    resetGame();
    createRoom({ id: makeRoomId(), playerCount, createdAt: Date.now() });
    setPlayerCount(playerCount);
    setIndex(0);
    setDraft(emptyDraft([]));
    setPending(null);
    setStep("register");
  };

  const handleRegisterNext = () => {
    const usedDoors = players.map((p) => p.doorId).filter((d): d is DoorThemeId => !!d);
    setPending({
      ...draft,
      name: draft.name.trim(),
      otherTrait: draft.traits.includes("other") ? draft.otherTrait.trim() : "",
      id: makePlayerId(),
      doorId: pickIdentityDoor(draft.traits, usedDoors),
    });
    setStep("door");
  };

  const handleDoorConfirm = () => {
    if (!pending) return;
    addPlayer(pending.name, pending.characterId, {
      id: pending.id,
      traits: pending.traits,
      otherTrait: pending.otherTrait || undefined,
      doorId: pending.doorId,
    });

    const registered = [...players.map((p) => ({ id: p.id, doorId: p.doorId!, characterId: p.characterId })), pending];
    setPending(null);

    if (index + 1 >= total) {
      setDoors(buildGameDoors(registered.map((p) => ({ playerId: p.id, doorId: p.doorId }))));
      setTurnOrder(registered.map((p) => p.id));
      setStep("ready");
    } else {
      setIndex(index + 1);
      setDraft(emptyDraft(registered.map((p) => p.characterId)));
      setStep("handoff");
    }
  };

  const handleStart = () => {
    setGamePhase("ordering");
    router.push("/intro");
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={`${step}-${index}`}
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -24 }}
        transition={{ duration: 0.25 }}
      >
        {step === "room" && (
          <RoomStep
            playerCount={playerCount}
            onPlayerCountChange={setPlayerCount}
            onBack={() => router.push("/")}
            onCreate={handleCreateRoom}
          />
        )}

        {step === "register" && (
          <RegisterStep
            index={index}
            total={total}
            draft={draft}
            usedCharacterIds={players.map((p) => p.characterId)}
            usedNames={players.map((p) => p.name)}
            onChange={(patch) => setDraft((d) => ({ ...d, ...patch }))}
            onBack={() => setStep(index === 0 ? "room" : "handoff")}
            onNext={handleRegisterNext}
          />
        )}

        {step === "door" && pending && (
          <DoorRevealStep
            playerName={pending.name}
            doorId={pending.doorId}
            isLast={index + 1 >= total}
            onConfirm={handleDoorConfirm}
          />
        )}

        {step === "handoff" && (
          <HandoffStep nextIndex={index} onContinue={() => setStep("register")} />
        )}

        {step === "ready" && room && (
          <ReadyStep room={room} players={players} doorCount={doors.length} onStart={handleStart} />
        )}
      </motion.div>
    </AnimatePresence>
  );
}

export default function SetupPage() {
  return <ClientOnly><Setup /></ClientOnly>;
}
