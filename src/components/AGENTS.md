# Components

Rules for everything under `src/components`. The visual direction is in [design.md](../../design.md), the decisions in [spec 0004](../../docs/specs/0004-design-system-ui-foundation/index.md), and the root `AGENTS.md` rules apply on top.

## Where things go

- `ui/`: generic parts (button, fields, dialog, menu, tabs, tooltip, badge, card, table, pagination, theme switch). `ui/dataTable/` is the list table. No feature knowledge in here.
- `shells/`: the four page frames and their parts (wordmark, nav links, mobile nav, user badge).
- `design/`: the development only gallery (`/design`). Fixtures live in `design/fixtures.ts`, never under `src/app`.
- Anything else is grouped by feature (`status/`, later `payments/`).

## Rules

- **File names.** Component files are PascalCase (`StatusBadge.tsx`), hooks and helpers camelCase (`useListUrlState.ts`). A test sits beside its file (`StatusBadge.test.tsx`).
- **Arrow functions and exports.** `export const Button = (...) => ...`. No `function` keyword. Props types go in `types/components.ts` (or a topic file in `types/`), never in the component file.
- **Tokens only.** Colours come from the tokens, so a component never contains a hex value, a palette class (`bg-red-600`) or a `dark:` variant. The tokens flip with the mode by themselves.
- **Never build a class name by interpolation.** `p-${n}` and `bg-${tone}-soft` are invisible to Tailwind and to the scan tests. Write each class out in full in a lookup object (see `Badge`, `Button`).
- **Spacing and motion.** Padding, margin and gap use only the steps 0, 0.5, 1, 1.5, 2, 3, 4, 6, 8, 12 and 16, or the density variables (`p-(--pad-card)`). Every `transition`, `duration-`, `ease-` and `animate-` class has `motion-safe:`, with durations 150 or 200 and `ease-out`.
- **Focus.** Every interactive element carries `FOCUS_RING` (`constants/styles.ts`): a 2px ring with a 2px offset in the page colour, on `focus-visible` only.
- **Status is never shown by colour alone.** A status or tone always has a text label and an icon (`Badge`, `StatusBadge`, `Alert`, `FieldError`, toasts).
- **Dialogs and drawers have a title.** `ConfirmDialog`, `NavDrawer` and the filter sheet use Headless UI `DialogTitle`. They trap focus, close on Escape and return focus to their trigger. Give a destructive confirm `data-autofocus` on Cancel.
- **Interactive parts use Headless UI** (`Field`, `Label`, `Description`, `Dialog`, `Menu`, `TabGroup`, `RadioGroup`, `Checkbox`, `Switch`, `Select`). The tooltip is ours because Headless UI has none.
- **`asChild`.** `Button` takes `asChild` to give its look to one child, usually a link: `<Button asChild><Link href='/x'>Go</Link></Button>`.
- **Loading is composed**, there is no `isLoading` prop: `<Button disabled aria-busy><Spinner decorative /> Saving</Button>`. A standalone `Spinner` always shows the word Loading.
- **Money and dates.** Show money only through `Amount` (or `formatMoney`), never `toFixed`, `parseFloat` or a float division. Show dates through `DateTime` (UTC).
- **One `h1` per page.** `PageHeader` is the `h1` (it takes `as='h2'` inside a gallery panel). Cards take `as` so the heading order never skips a level.
- **Server and client.** Add `'use client'` only for state, effects or browser APIs. A server file cannot pass a function or a component to a client component: nav icons are `IconName` strings, `DataTable` columns live in a client wrapper per list. A component that a server file may draw must not attach an event handler unless one was passed in.
- **Money in a table cell, status in a cell, icon in a link:** compose the existing parts, do not restyle a one off. If a part is missing, add it to `ui/` and show it in the gallery in both modes.

## Tests

Each component has a test that runs `expectNoAxeViolations()` (`src/test/expectNoAxeViolations.ts`). jsdom cannot see colour, so contrast is proved by the token test and by the browser axe run on the gallery. `vitest.setup.ts` polyfills `ResizeObserver` and `getAnimations`; it sets no `matchMedia`, so a test that needs one calls `stubMatchMedia()` (`src/test/stubMatchMedia.ts`).
