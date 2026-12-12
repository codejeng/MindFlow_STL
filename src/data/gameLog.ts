// ─── Play history ────────────────────────────────────────────────────────────

import type { AbilityId } from "@/data/finalPhase";

export type LogEvent =
  | { type: "life-event" }
  | { type: "good-moments" }
  | { type: "challenge"; success: boolean }
  | { type: "wrong-guess" }
  | { type: "exit" }
  | { type: "ability"; ability: AbilityId; targetId: string };

export type LogEntry = LogEvent & { turnNumber: number; playerId: string };

export function describeEvent(event: LogEvent, nameOf: (id: string) => string): string {
  switch (event.type) {
    case "life-event":     return "ตอบการ์ด Life Event";
    case "good-moments":   return "ได้การ์ด Good Moments";
    case "challenge":      return event.success ? "ทำ Challenge สำเร็จ" : "ทำ Challenge ไม่สำเร็จ";
    case "wrong-guess":    return "ทายประตู ยังไม่ถูกต้อง";
    case "exit":           return "ออกจากเขาวงกต เป็น Game Master";
    case "ability":        return `ใช้ ${event.ability === "path" ? "Path Control" : "Card Control"} ช่วย ${nameOf(event.targetId)}`;
  }
}
