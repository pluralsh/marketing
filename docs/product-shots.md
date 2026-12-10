# Product shots: design language

Product shots are the small, focused images of the Plural console on marketing
pages. Each one shows **one idea** that goes with the copy next to it, not the
full UI. They follow the console design system (`@pluralsh/design-system`) and
the product-shot system in
[pluralsh/console#4566](https://github.com/pluralsh/console/pull/4566).

Code lives in `src/components/product/`:

| File                   | What it holds                                                                   |
| ---------------------- | ------------------------------------------------------------------------------- |
| `shotKit.tsx`          | Stage, card, chip, spinner, check, cursor, connector, theme tokens. Start here. |
| `contourPaths.ts`      | Contour lines for the stage background (copied from console#4566).              |
| `ConsoleSnippets.tsx`  | Animated, interactive shots (PR approval, upgrade prep, sentinels, triggers).   |
| `AgentFlowPanels.tsx`  | Fixed-height looping shots for "How it works" timelines.                        |
| `BenefitShots.tsx`     | Static shots for benefit cards.                                                 |
| `integrationLogos.tsx` | Integration logos (Linear, Slack, PagerDuty, clock) from the design system.     |
| `useLoopPhase.ts`      | Steps a shot through phases while it's on screen, then holds and loops.         |

## Composition

- **Stage, then floating cards.** A rounded stage (16px) with contour lines, and
  one to three cards floating on it with a soft purple glow. Use `SnippetStage`
  and `Card`.
- **No console window behind floating cards.** The cropped console frame
  (nav rail, top bar) competes with the cards and makes text hard to read. Only
  use a window if the UI sits fully _inside_ it.
- **One idea per shot.** Cut everything that doesn't support the sentence next
  to it. If you need a second idea, make a second shot.
- **Flows read top to bottom.** Chain cards with `Connector` (alert → agent →
  PR). Every card in a flow is the same full width, with status chips aligned
  on the right.
- **Agent cards get the purple outline** (`agentFrame`, purple-300 `#747AF6`).
  Everything else uses the normal card border.

## Themes

Every shot takes `theme="dark" | "light"`. Tokens are CSS variables set on the
stage (`shotThemes` in `shotKit.tsx`), so children use `ui.*`, `chipTones` and
`var(--s-*)`, never raw hex values.

- **One theme per section.** Shots in the same section (a row of cards, a
  timeline, a run of feature rows) all share a theme.
- **Alternate between sections** to break up a long page, e.g. hero dark,
  benefits light, features dark, timeline light.
- Dark uses console greys: stage `#111216`, card `#1F2026`, text `#EBEFF0`.
- Light uses stage `#F1F2F6`, white cards, text `#1F232C`, plus a hairline
  border so the stage doesn't disappear into the page.

## Color

- **Fake buttons are quiet:** a purple tint with a thin border
  (`actionButton`), never a solid fill. Solid purple belongs to the site's
  real buttons, and a solid fake button pulls attention away from them.
- **Done / approved:** the success colors as a tinted button (`doneButton`)
  or the `success` chip.
- **Status chips** use the console chip tones: `success`, `danger`, `warning`,
  `info`, `neutral`. Use them for state (Firing, Running, Open, Approved), not
  decoration.
- **Chips stacked in a column share one fixed width** (centered text), so
  they line up instead of ragging.
- **Cursor:** the console-shot arrow in blue-300 `#66C7FF` with a dark
  outline, labeled with a chip (4px radius, info-tone border, dark fill), not a
  rounded collaboration-tool pill (`Cursor`). Blue keeps it readable on dark
  stages and separate from the site's purple buttons.

## Type

Shots use the console fonts, scoped to shots only:

- `font-console`: Inter (set on the stage, so cards inherit it).
- `font-console-mono`: Monument Semi-Mono, for code, diffs, branch names,
  version numbers and cron strings only.

Don't use the site fonts (Articulat, Newsreader, JetBrains Mono) inside a shot.

Sizes: 13px body, 12px secondary text and chips' neighbors, 11px chips and
mono. Titles are 13px semibold.

## Corner radius

One nested scale (`radius` in `shotKit.tsx`). Never hardcode another value.

| Element                                                           | Radius |
| ----------------------------------------------------------------- | ------ |
| Stage                                                             | 16px   |
| Cards, containers (VPC boxes, segmented controls)                 | 10px   |
| Things inside cards: code wells, icon tiles, buttons, tabs, tiles | 6px    |
| Chips                                                             | 4px    |
| Spinners, progress bars, dots                                     | full   |

## Copy inside shots

- **No dot-separated meta text** (`sentinel · rules in git`,
  `demo-workbench · new job`). It reads like raw UI. Use a chip, a second line,
  or a short phrase instead ("New job in demo-workbench").
- **Sentence case** for status lines ("Recorded in the audit log", "Nothing
  merges without you"), not lowercase mono hints.
- **Use real demo data** from the Workbenches demo (`public/workbench-demo`):
  `demo-workbench`, the Flow 500s alert on `demo-prod`, PR #232 in
  `pluralsh/plrl-cd-test`. Flag anything invented.
- **Name an integration with its logo** next to the text (Linear, Slack,
  PagerDuty, or a clock for schedules). Logos come from the console design
  system; add new ones to `integrationLogos.tsx`.
- **Lists of things become chips** (`Prometheus` `Loki` `GitHub`), not a
  dotted string.

- **Purple outline marks the agent, not the focus.** Only use `agentFrame` on
  a card that _is_ the agent (a workbench or sandbox), never to highlight an
  alert or a step.
- **No redundant labels.** Don't repeat what a number, icon or title already
  says ("Step 1 · Configure" over "Configure your agent", "Subagent" on every
  row).

## Motion

- Animate only while on screen (`useLoopPhase`, `useInView`).
- Show work happening, then the outcome: spinners turn into checks, diffs
  stream in, a cursor clicks Approve. Hold the end state ~2.6s, then loop.
- Cards enter with a small fade and 6–10px rise; nothing bigger.
- Respect reduced motion: show the finished state, no loops.
- Interactive bits (Approve button, trigger tabs) stay real buttons; a click
  pins the state and stops auto-play.

## Adding a new shot

1. Write the sentence it supports. Decide the one idea it shows.
2. Pick data from the Workbenches demo; note anything made up.
3. Build it from `shotKit` pieces: `SnippetStage` → `Card` → rows with `Chip`,
   `Check`, `Spinner`. Use `ui.*` tokens and `radius.*` only.
4. Add a `theme` prop and choose dark or light so it alternates with its
   neighbors.
5. Check it at 1440px and 375px wide, in both themes, and with reduced motion.
