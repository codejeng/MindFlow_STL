# MindFlow STL — Agent Rules

This file documents project-wide conventions that all AI agents must follow when working on this codebase.

## UI & Styling Rules

### No Emojis
**Do not use emoji characters anywhere in the codebase.**
This applies to:
- JSX / TSX render output (visible text, labels, buttons)
- String constants and data definitions (e.g. role labels, category names)
- Comments and documentation strings inside source files

Use plain Thai or English text, MUI icons (`@mui/icons-material`), or SVG assets instead.

## Technology Stack

- Framework: **Next.js** (App Router, TypeScript)
- Styling: **MUI (Material UI v5)** — use `sx` prop for all styling; do not use Tailwind or inline `style` except for `objectFit` / image properties
- Animation: **Framer Motion**
- State: **React Context** (`GameContext`) — extend this for new shared state, do not add separate stores
- Icons: **`@mui/icons-material`** — prefer these over emoji or custom SVG where possible

## File & Folder Conventions

- Pages live under `src/app/<route>/page.tsx`
- Shared UI components go in `src/components/common/`
- Global state lives in `src/context/GameContext.tsx`
- Public static assets: `public/` — images in `public/images/`, character sprites in `public/characters/`, deck icons in `public/deck-icons/`

## Navigation Flow

```
/ (Home)  →  /setup  →  /intro  →  /mission-start  →  /mission  →  /play  →  /summary
```

Back buttons must use explicit `router.push(previousRoute)` — not `router.back()` — so the flow is always predictable.

## Design Tokens (shared across all pages)

```ts
const BG      = "#FAF5EC";  // page background
const PRIMARY = "#4E7B5E";  // brand green
const ACCENT  = "#CF6B3E";  // warm orange accent
const CARD_BG = "#FFFFFF";  // card surfaces
```

## Critical Game Logic Rules

- **Mission Gate Penalty**: If a player lands on the Mission Gate channel but has NOT completed all 3 missions, their turn must be skipped.
- **Heart Gate Entry**: ALL players must finish their missions and unlock their Mission Doors (`doorUnlocked = true`) before the Heart Gate can be opened. Use `Array.prototype.every()`, not `some()`.
- **Heart Gate Checking**: The `HeartGateWaitingScreen` must ALWAYS derive player readiness from `Player.doorUnlocked`. Do NOT use manual React state checkboxes.
- **Heart Gate Early Access**: Players can access the `HeartGateWaitingScreen` at any time via the "จบเกม" button to check the team's progress. If they try to unlock it early, they suffer a "skip turn" penalty and return to the board.
- **Identity doors** (`src/data/doorProfile.ts`, `src/data/doors.ts`): each door is drawn and described from its owner's nine registration answers. Guessers see the picture, quote, riddle and first word only; the other two words and the meaning of the small mark (`ownerOnly`) are shown to the owner alone.
- **Missions**: a player who has left the maze has no missions. Paying 7 Heart Coins completes one goal of the mission it was tapped on, never the same kind of goal in other missions.
- **Final Phase**: the remaining players have 2 laps around the physical board. The app never counts laps or ends the phase by turns; the players press the end button themselves. Game Master uses refill once everyone has had a turn.
- **Screens that end a turn** take the player as a prop. `getCurrentPlayer()` already returns the next player while the old screen fades out.
- **Reflection & Johari Window** (`src/data/reflection.ts`):
  - Every player copies their paper score sheet after the game: one score per card (+1 to +3) for themselves and each friend, in 3 dimensions (communication, self-awareness, social insight).
  - Scores are stored per card, never as totals. An average is total / number of cards; friends' scores are pooled.
  - A dimension is "high" from an average of 2. Self high + peer high = Open, peer only = Blind, self only = Hidden, neither = Unknown.
  - No score is not a zero: show "no score" and do not place that dimension in the window.
  - Individual results open only behind the pass-the-phone gate. The group page shows averages and head counts, never names.
