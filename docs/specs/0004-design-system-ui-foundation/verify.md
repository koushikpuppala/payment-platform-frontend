# Verify: Design system and UI foundation · spec 0004 · updated 2026-12-05 · verified 2026-12-05
_Steps derived from spec 0004 acceptance criteria. `/check verify` runs these; `/test` locks the durable ones. Start the app with `pnpm dev` (the gallery returns 404 in a production build). Bring the browser tab to the front, or React's streaming swap never finishes._

## UI / manual
- [x] Open `/design` with the device on light, then on dark → the page follows the device in System mode, and both panels show the same sections, one in each mode → AC-11, AC-15
- [x] On `/design`, press Light, Dark, System in the theme switch, then reload after each → the whole page changes at once, the choice survives a reload, and there is no flash of the other colours (V1) → AC-15
- [x] Open `/design?mode=light` and `/design?mode=dark` → one full width sheet each, one `h1`, no gallery header → AC-11
- [x] On `/design`, read the colour swatches in both panels → every value matches the `Light` and `Dark` column of `design.md` (V2, V3) → AC-1, AC-2
- [x] Look at `₹1,23,456.00`, `-₹10.00` and `$1,234.56` on `/design` → the rupee sign renders in Inter, digits line up in a column (V4) → AC-4
- [x] Press Tab through the buttons on `/design` → a 2px ring with a gap shows on keyboard focus, none on a mouse click, in both modes → AC-6
- [x] Open the confirm dialog, the danger dialog, the menu drawer and the actions menu → each has a title, Escape closes it and focus returns to the button that opened it, the dialog sits on a dim scrim with a shadow, cards beside it have none → AC-6, AC-16
- [x] Turn on reduced motion in the browser, open a dialog → it appears at once, the spinner is a still icon beside the word Loading → AC-6, AC-16
- [x] Open `/design/shells/customer` at 390 wide, then `staff`, `admin` and `auth` at 1280 wide, in both modes → one `h1` each, the first nav item is marked current, no sideways page scroll at 360, 768 and 1280 (V6, V7, V8) → AC-8, AC-11
- [x] On the customer shell below `md`, press the menu button → one drawer opens with the links and the theme switch in its footer, Escape and choosing a link close it, focus returns to the button → AC-6, AC-8, AC-15
- [x] Measure heights on the shells → customer: button 44px, table row 56px, body text 16px, card padding 24px; staff and admin: 36px, 40px, 14px, 16px, the same in light and dark (V9) → AC-9
- [x] On `/design/table`, click a sortable header twice, then a third time → the address shows `sort=customer`, `sort=-customer`, then no sort, the arrow shows only on the sorted column (V10, V11) → AC-10
- [x] On `/design/table`, choose a status, pick a From and a To date, go to page 2 → the address gets `status=`, `from=YYYY-MM-DD`, `to=YYYY-MM-DD`, `page=2`, and changing a filter drops `page` (V9, V11) → AC-10, AC-14
- [x] Reload `/design/table` with those parameters, and watch the address bar → the state is restored and the address does not change by itself on load → AC-10
- [x] Open `/design/table?page=9` → a "past the end" state with a link to page 1, and no jump → AC-10
- [x] Open `/design/table` below `md` → record cards instead of the grid, the filters in a bottom sheet behind a Filters button → AC-10
- [x] Open `/design/table?limit=500&foo=1&sort=bogus` → the footer says `Showing 1–47 of 47` (the limit is capped at 100), and `foo` and the bad sort have no effect (V12) → AC-14
- [x] In the browser, block every script file except the inline one, store `dark` with the system on light, load `/design` → the body background already equals the dark `background` token; repeat with nothing stored and the system on dark (V13, V14) → AC-15
- [x] Run the browser axe check (`axe-core`, colour contrast on) on `/design`, `/design?mode=dark`, each shell page and `/design/table`, in light and dark → zero violations → AC-5, AC-11

## Commands
- [x] `pnpm check` → Biome clean → AC-12
- [x] `pnpm typecheck` → no errors → AC-12
- [x] `pnpm test` → all tests pass, including token parity and contrast in both modes, the palette, motion and spacing scans, and the axe test of every component → AC-2, AC-3, AC-5, AC-6, AC-16
- [x] `pnpm build` → builds, `/` stays prerendered, `/design` and its sub pages are listed → AC-15
- [x] `pnpm start` then `curl -s -o /dev/null -w '%{http_code}' localhost:3000/design` → `404` (and `200` for `/`) → AC-11
- [x] `grep -rn "dangerouslySetInnerHTML" src --include=*.tsx` → exactly one hit, in `src/app/layout.tsx`, with a reason → AC-15
- [x] `grep -rnE "toFixed\(|parseFloat\(" src --include=*.ts --include=*.tsx` (skip tests and the generated file) → no hit → AC-4
- [x] `diff docs/specs/0004-design-system-ui-foundation/index.md ../payment-platform-backend/docs/specs/0004-design-system-ui-foundation/index.md` → no difference → AC-13

## Acceptance-criteria coverage
- AC-1 covered by the swatch step and the ten screenshots in `screens/` · AC-2 by the swatch step and `pnpm test` · AC-3 by `pnpm test` and the axe step · AC-4 by the rupee step and the `toFixed` grep · AC-5 by `pnpm test` and the axe step · AC-6 by the focus, dialog and reduced motion steps · AC-7 by `pnpm test` (the status map test lists all 21 statuses) · AC-8 by the shell and drawer steps · AC-9 by the height step · AC-10 by the `/design/table` steps · AC-11 by the gallery steps and the `curl` step · AC-12 by `pnpm check`, `typecheck` and `test` · AC-13 by the `diff` step and a read of root `AGENTS.md` and `src/components/AGENTS.md` · AC-14 by the filter and `limit=500` steps · AC-15 by the theme steps, the block scripts step and the `dangerouslySetInnerHTML` grep · AC-16 by the dialog, reduced motion and scan steps.

## Value sourcing coverage
- V1 Theme preference, resolved theme, applied theme: the switch and reload step; storage throwing is covered by `src/lib/theme.test.ts`
- V2 Colours in each mode: the swatch step (compare to `design.md`)
- V3 Overlay shadow and scrim: the dialog step
- V4 `Amount` digits and symbol: the rupee step (vary INR and USD)
- V5 `StatusBadge` tone, icon, label: the status badges section of `/design`, plus an unknown status (`chargeback`) shown neutral
- V6 `DateTime` text: the shell tables show UTC text with the ISO value in `datetime`; vary the machine time zone and the text must not change
- V7 Nav current item: the shell steps (open `/admin`-like paths and check only the longest match is marked)
- V8 Nav items, user name and role label, icon: props in the shell steps (the gallery fixtures supply them)
- V9 Density variables: the height step in both modes
- V10 `DataTable` rows, total, total pages, loading: the `/design/table` steps (47 rows, 3 pages of 20)
- V11 Current sort and filters, `from` and `to` in the inputs: the address steps (vary the values, reload)
- V12 List page query values: the `limit=500` step and the date step (a `to` of 2026-12-05 sends the start of 2026-12-06 UTC)
- V13 Browser chrome `theme-color`: view source of `/` and check two `theme-color` tags equal the two `background` tokens
- V14 Gallery data and shell body: fixtures only, no real person, token or key
