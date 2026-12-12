"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button, Container, Typography } from "@mui/material";
import { AnimatePresence } from "framer-motion";
import ClientOnly from "@/components/common/ClientOnly";
import GameFrame from "@/components/common/GameFrame";
import PageTransition from "@/components/common/PageTransition";
import { usePersistedState } from "@/hooks/usePersistedState";
import { useGame, type Player } from "@/context/GameContext";
import { groupResults, hasFinishedSheet, playerResults } from "@/data/reflection";
import RecapScreen from "./components/RecapScreen";
import SheetIntroScreen from "./components/SheetIntroScreen";
import ScoreInputScreen, { type Drafts } from "./components/ScoreInputScreen";
import ResultsHubScreen from "./components/ResultsHubScreen";
import PrivateGateScreen from "./components/PrivateGateScreen";
import OverviewScreen from "./components/OverviewScreen";
import JohariScreen from "./components/JohariScreen";
import InsightScreen from "./components/InsightScreen";
import GroupScreen from "./components/GroupScreen";

type PlayerStep = "sheet-intro" | "input" | "gate" | "overview" | "johari" | "insight";
type Step = { name: "recap" | "hub" | "group" } | { name: PlayerStep; playerId: string };

/** After a refresh anyone could be holding the phone, so personal pages ask for their owner again. */
const toPublicStep = (step: Step): Step => {
  if (!("playerId" in step)) return step;
  return { name: step.name === "input" || step.name === "sheet-intro" ? "sheet-intro" : "gate", playerId: step.playerId };
};

function Summary() {
  const router = useRouter();
  const { players, turnOrder, scoreSheets, resetGame } = useGame();
  const [step, setStep] = usePersistedState<Step>("summary.step", { name: "recap" }, toPublicStep);
  const [drafts, setDrafts] = usePersistedState<Record<string, Drafts>>("summary.drafts", {});

  // Leaving the page and coming back asks again too, not only a refresh
  useEffect(() => () => setStep(toPublicStep), [setStep]);

  const ordered = turnOrder.map((id) => players.find((p) => p.id === id)).filter((p): p is Player => p !== undefined);

  if (ordered.length === 0) {
    return (
      <Container maxWidth="sm" sx={{ py: 8, textAlign: "center" }}>
        <Typography variant="h5">ไม่พบข้อมูลเกม</Typography>
        <Button onClick={() => router.push("/")} sx={{ mt: 2 }}>กลับหน้าแรก</Button>
      </Container>
    );
  }

  const go = (next: Step) => { setStep(next); window.scrollTo(0, 0); };
  const isDone = (id: string) => hasFinishedSheet(ordered, scoreSheets, id);
  const everySheetIn = ordered.every((p) => isDone(p.id));

  // `justFinished` was saved in this same click, so the sheets read here do not have it yet
  const goToNextSheet = (justFinished?: string) => {
    const next = ordered.find((p) => p.id !== justFinished && !isDone(p.id));
    go(next ? { name: "sheet-intro", playerId: next.id } : { name: "hub" });
  };

  const player = "playerId" in step ? ordered.find((p) => p.id === step.playerId) : undefined;
  const to = (name: PlayerStep) => () => { if (player) go({ name, playerId: player.id }); };
  const toHub = () => go({ name: "hub" });
  const results = player ? playerResults(scoreSheets, player.id) : [];

  return (
    <PageTransition>
      <GameFrame>
        <AnimatePresence mode="wait">
          {step.name === "recap" && <RecapScreen key="recap" players={ordered} resultsReady={everySheetIn} onNext={() => goToNextSheet()} />}
          {step.name === "sheet-intro" && player && (
            <SheetIntroScreen
              key={`intro-${player.id}`} player={player} position={ordered.indexOf(player) + 1} total={ordered.length}
              onBack={() => go({ name: everySheetIn ? "hub" : "recap" })} onNext={to("input")}
            />
            )}
          {step.name === "input" && player && (
            <ScoreInputScreen
              key={`input-${player.id}`} evaluator={player} players={ordered}
              drafts={drafts[player.id] ?? {}} onDraftsChange={(d) => setDrafts((prev) => ({ ...prev, [player.id]: d }))}
              onBack={to("sheet-intro")} onDone={() => goToNextSheet(player.id)}
            />
            )}
          {step.name === "hub" && (
            <ResultsHubScreen
              key="hub" players={ordered}
              onOpenPlayer={(playerId) => go({ name: "gate", playerId })}
              onEditSheet={(playerId) => go({ name: "sheet-intro", playerId })}
              onOpenGroup={() => go({ name: "group" })}
              onLeave={(route) => { router.push(route); resetGame(); }}
            />
            )}
          {step.name === "gate" && player && <PrivateGateScreen key="gate" player={player} onBack={toHub} onOpen={to("overview")} />}
          {step.name === "overview" && player && <OverviewScreen key="overview" player={player} results={results} onBack={toHub} onNext={to("johari")} />}
          {step.name === "johari" && player && <JohariScreen key="johari" player={player} results={results} onBack={to("overview")} onNext={to("insight")} />}
          {step.name === "insight" && player && <InsightScreen key="insight" player={player} results={results} onBack={to("johari")} onDone={toHub} />}
          {step.name === "group" && <GroupScreen key="group" results={groupResults(scoreSheets, ordered.map((p) => p.id))} playerCount={ordered.length} onBack={toHub} />}
        </AnimatePresence>
      </GameFrame>
    </PageTransition>
  );
}

export default function SummaryPage() {
  return <ClientOnly><Summary /></ClientOnly>;
}
