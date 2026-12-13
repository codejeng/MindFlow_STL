"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import ClientOnly from "@/components/common/ClientOnly";
import { usePersistedState } from "@/hooks/usePersistedState";
import { useGame, makePlayerId, CHARACTERS } from "@/context/GameContext";
import { toProfile, type DoorProfile } from "@/data/doorProfile";
import { buildGameDoors, makeRoomId } from "@/data/doors";
import RoomStep from "./components/RoomStep";
import RegisterStep, { REGISTER_PAGES, type PlayerDraft } from "./components/RegisterStep";
import DoorRevealStep from "./components/DoorRevealStep";
import HandoffStep from "./components/HandoffStep";
import ReadyStep from "./components/ReadyStep";

function emptyDraft(usedCharacterIds: string[]): PlayerDraft {
  const free = CHARACTERS.find((c) => !usedCharacterIds.includes(c.id)) ?? CHARACTERS[0];
  return { name: "", characterId: free.id, answers: {} };
}

type Step = "room" | "register" | "door" | "handoff" | "ready";

interface PendingPlayer {
  id: string;
  name: string;
  characterId: string;
  door: DoorProfile;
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
  const [page, setPage]               = usePersistedState("setup.page", 0);
  const [draft, setDraft]             = usePersistedState<PlayerDraft>("setup.draft", () => emptyDraft([]));
  const [pending, setPending]         = usePersistedState<PendingPlayer | null>("setup.pending", null);

  const total = room?.playerCount ?? playerCount;

  const handleCreateRoom = () => {
    resetGame();
    createRoom({ id: makeRoomId(), playerCount, createdAt: Date.now() });
    setPlayerCount(playerCount);
    setIndex(0);
    setDraft(emptyDraft([]));
    setPage(0);
    setPending(null);
    setStep("register");
  };

  const goToPage = (next: number) => { setPage(next); window.scrollTo(0, 0); };

  const handleRegisterBack = () => {
    if (page > 0) goToPage(page - 1);
    else setStep(index === 0 ? "room" : "handoff");
  };

  const handleRegisterNext = () => {
    if (page < REGISTER_PAGES - 1) { goToPage(page + 1); return; }
    const door = toProfile(draft.answers);
    if (!door) return;
    setPending({ id: makePlayerId(), name: draft.name.trim(), characterId: draft.characterId, door });
    setStep("door");
    window.scrollTo(0, 0);
  };

  const handleDoorConfirm = () => {
    if (!pending) return;
    addPlayer(pending.name, pending.characterId, { id: pending.id, door: pending.door });

    const registered = [...players, pending];
    setPending(null);
    // The next player must not find these answers in the form
    setDraft(emptyDraft(registered.map((p) => p.characterId)));
    setPage(0);

    if (index + 1 >= total) {
      setDoors(buildGameDoors(registered.flatMap((p) => (p.door ? [{ playerId: p.id, profile: p.door }] : []))));
      setTurnOrder(registered.map((p) => p.id));
      setStep("ready");
    } else {
      setIndex(index + 1);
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
        key={`${step}-${index}-${page}`}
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
            page={page}
            draft={draft}
            usedCharacterIds={players.map((p) => p.characterId)}
            usedNames={players.map((p) => p.name)}
            onChange={(patch) => setDraft((d) => ({ ...d, ...patch }))}
            onBack={handleRegisterBack}
            onNext={handleRegisterNext}
          />
        )}

        {step === "door" && pending && (
          <DoorRevealStep
            playerName={pending.name}
            door={pending.door}
            isLast={index + 1 >= total}
            onConfirm={handleDoorConfirm}
            onEdit={() => setStep("register")}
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
