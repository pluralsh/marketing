# Product shots: design language

Product shots are the small, focused images of the Plural console on marketing
pages. Each one shows **one idea** that goes with the copy next to it, not the
full UI. They follow the console design system (`@pluralsh/design-system`) and
the product-shot system in
[pluralsh/console#4566](https://github.com/pluralsh/console/pull/4566).

Code lives in `src/components/product/`:

| File                   | What it holds                                                                            |
| ---------------------- | ---------------------------------------------------------------------------------------- |
| `shotKit.tsx`          | Stage, card, chip, spinner, check, cursor, connector, theme tokens. Start here.          |
| `contourPaths.ts`      | Contour lines for the stage background (copied from console#4566).                       |
| `ConsoleSnippets.tsx`  | Animated, interactive shots (PR approval, upgrade prep, sentinels, triggers).            |
| `AgentFlowPanels.tsx`  | Looping shots for "How it works" timelines (300px min, grow to fit).                     |
| `BenefitShots.tsx`     | Static shots for benefit cards.                                                          |
| `integrationLogos.tsx` | Logos from the design system: Linear, Slack, PagerDuty, clock, Prometheus, Loki, GitHub. |
| `useLoopPhase.ts`      | Steps a shot through phases while it's on screen, then holds and loops.                  |

Page-level visuals that use the same kit live in `src/components/sections/`:

| File                     | What it holds                                                    |
| ------------------------ | ---------------------------------------------------------------- |
| `ProblemList.tsx`        | Problem section: plain text rows, no shots.                      |
| `PlatformStack.tsx`      | Isometric stack (agents, context, guardrails) with integrations. |
| `ResultsInfographic.tsx` | Case-study results: headline stats and direct-labeled bars.      |

## Composition

- **Stage, then floating cards.** A rounded stage (16px) with contour lines, and
  one to three cards floating on it with a soft purple glow. Use `SnippetStage`
  and `Card`.
- **No console window behind floating cards.** The cropped console frame
  (nav rail, top bar) competes with the cards and makes text hard to read. Only
  use a window if the UI sits fully _inside_ it.
- **Problem sections are text only.** Don't spend shots there; save the
  visuals for what Plural does.
- **One idea per shot.** Cut everything that doesn't support the sentence next
  to it. If you need a second idea, make a second shot.
- **Flows read top to bottom.** Chain cards with `Connector` (alert → agent →
  PR). Every card in a flow is the same full width, with status chips aligned
  on the right.
- **Agent cards get the purple outline** (`agentFrame`, purple-300 `#747AF6`).
  Everything else uses the normal card border.
- **Anchor UI in a frame.** Chips, commands and status never float loose under
  text. Put them in a bordered card (or a framed console panel: command in a
  shaded header strip, outcome in the body) so they read as product, not
  decoration.
- **Card footers say what happens next.** One line: current status on the left
  (spinner, check or icon plus text), the next step on the right (muted with a
  spinner while it runs, action-colored with `→` once it's ready). Example:
  "Root cause found · Opening PR" becomes "PR #232 opened · Review →". Use
  `StatusRow` in `AgentFlowPanels.tsx`. Don't use a chip for a next step.

## Full-frame interactive shots

A hero can show a whole product screen instead of floating cards when the
product is the place you work (`DevboxDesktop` in `shots/DevboxDesktop.tsx`).
It follows the real console screen closely (here
`workbenches/workbench/devboxes` in pluralsh/console): the same regions,
labels and controls, with realistic demo data and fewer of them. Same tokens,
radius, chips and fonts as every other shot, plus:

- **A real window, not a screenshot.** Every control is a real button or
  input: switch sessions, message the agent, answer the permission card,
  change autonomy, type in the terminal, open Changes and Browser.
- **It plays itself until touched.** A scripted loop (cursor, then the state
  change) runs while on screen; the first click or keystroke pins it and stops
  autoplay. Reduced motion skips autoplay.
- **Layout follows the window's width**: everything from 960px; icon rail,
  sessions and chat from 720px (the side panel opens in place of the chat);
  chat alone below that, with the panel behind a button.
- **Give it the full width.** A full screen needs room, so it sits under the
  hero copy rather than beside it.
- **Keep the script short**: act once, show the outcome.

Build new full-frame shots on `ConsoleWindow` (`shots/ConsoleWindow.tsx`): it
gives the stage, the console's icon rail and breadcrumb, width tracking and the
autoplay cursor (`useConsoleDemo`). The page body is yours. `HomeDesktop`,
`UpgradeDesktop`, `ClustersDesktop`, `AgentRunsDesktop`, `SelfServiceDesktop`,
`StacksDesktop` and `SecurityDesktop` are built on it.

## Shots on data-driven pages

Pages in `src/content/pages` pick a shot by id instead of an image:
`shot: 'upgrade-plan'` on a hero or feature row. The ids live in
`shots/contentShots.tsx`. Heroes render dark and should use a full console
screen (`*-desktop`); feature rows render light and use a snippet that shows
what that row's copy says.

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
  dotted string. Where space is tight, show tools as logo-only chips (with a
  screen-reader name) instead of long text chips.
- **Tool logos keep their brand colors** (Prometheus orange, Loki gradient);
  app logos (Linear, GitHub) use `currentColor` so they follow the theme.
- **Plural as an actor uses `AgentAvatar`**: the Plural app icon from the
  Brand Guidelines file, the gold-to-purple tile on light and dark shots alike. Use it only where Plural did something (an agent's card, a
  job, the author of a PR). Keep standard icons (PR, check, alert) for types
  of things, and don't use internal console icons a visitor can't read.
  No separate AI sub-brand: the agents are Plural.

- **Purple outline marks the agent, not the focus.** Only use `agentFrame` on
  a card that _is_ the agent (a workbench or sandbox), never to highlight an
  alert or a step.
- **No redundant labels.** Don't repeat what a number, icon or title already
  says ("Step 1 · Configure" over "Configure your agent", "Subagent" on every
  row).

## Small screens

- **Nothing important wraps or clips.** Buttons and chips are `whitespace-nowrap`
  and `shrink-0`. Titles stay whole; secondary text (`demo-prod`, long status)
  truncates first.
- **Shorten copy before shrinking type.** "Ready for review", not "Awaiting
  your review"; "Approved LLM", not "Your approved LLM".
- **Panels grow instead of clipping.** Use a min height for alignment
  (`min-h-[300px]`), never a fixed height that cuts content off.
- **Switch layouts on the visual's own width, not the viewport's**
  (`ResizeObserver`), so in-between sizes like two-column laptops don't get
  cramped. The platform stack shows labels beside the layers only when the
  diagram is at least 620px wide, otherwise it lists them below.
- Check 1440, 1280, 1024, 768 and 375px.

## Diagrams and data

- **Isometric diagrams** (`PlatformStack`): draw each layer's art flat in a
  -1..1 square and lay it onto the plane with one SVG matrix, using
  `vectorEffect="non-scaling-stroke"`. Avoid glyphs on the planes (a check
  mark skews into an "L"); use simple shapes. Labels and logos sit off the
  planes, connected by leader lines or flowing dashed connectors. Layers spread
  apart once on scroll.
- **Infographics follow Tufte:** one encoding (bar length equals the labeled
  value on a 0–100% track), direct labels, one accent color, no legend, no
  decorative count-ups. Show final numbers. Add a small source line. Cut any
  line that doesn't add information.
- **Lead with the strongest signal.** If a proof point matters most ("Trusted
  by one of the largest US banks"), make it the heading, not a footnote.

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
5. Frame any loose chips or commands; give card footers a next step.
6. Check it at 1440, 1024, 768 and 375px wide, in both themes, and with
   reduced motion.
