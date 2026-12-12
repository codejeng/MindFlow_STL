"use client";

import type { ReactNode } from "react";
import { useHydrated } from "@/hooks/usePersistedState";

/** Waits for the saved game, so a refresh never flashes the first screen or "no game found". */
export default function ClientOnly({ children }: { children: ReactNode }) {
  return useHydrated() ? children : null;
}
