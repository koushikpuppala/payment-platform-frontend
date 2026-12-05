# Review, feat/design-system-and-ui-foundation, 2026-12-05

**Reviewed by**: claude-opus-5-5 (author on a different model, not stated)
**Scope**: 218 files (of 289 changed; vendored skill packs, lock files, generated types, screenshots and the font skipped), branch vs master (merge base e60a047, all changes uncommitted or untracked)
**Verdict**: Changes requested

## Summary
The change adds the design system and UI foundation from spec 0004: tokens in both modes tied to `design.md` by tests, a flash free theme script with a matching store, about 30 Headless UI based components, four shells, a URL driven TanStack v9 `DataTable`, `parseListQuery` and a gallery that returns 404 in production. Overall quality is high. The theme mechanism, the scans and `parseListQuery` are careful and well tested. The security surface is sound: the one inline script is a constant, the stored value is only compared, and the gallery guard works. The two problems that should block merge are both in the list table: it builds each address write from address data that is stale while a navigation is pending, and its date inputs can show a date range that the backend call silently dropped.

## Major

### 🟠 Address writes start from stale search params while a navigation is pending, so quick actions are lost and controlled inputs jump back, `src/components/ui/dataTable/useListUrlState.ts:58`
**Problem**: `write` (line 58) and `hrefForPage` (line 72) start from `useSearchParams()`. `router.replace` runs inside `startTransition` (line 69), so `useSearchParams()` keeps returning the old params until the new server render commits. On a real list page that wait is a round trip to the backend. During it:
1. A second action (choosing filter B after filter A, or setting the "To" date right after the "From" date) builds its address from the old params. Its `router.replace` replaces the first one, so the first change is lost.
2. The filter `Select` (`FilterSelect.tsx:9`) and the date `Input`s (`DateRange.tsx:12,21`) take their `value` from the address. React puts the old value back after `onChange`, so the chosen option or date jumps back to its old value until the navigation finishes. Typing a date with the keyboard is worse. A native date input fires `change` on each keystroke once the date is complete (year `0002`, `0020`, `0202`, `2026`), so each keystroke starts a navigation and resets the field.

**Why it matters**: Every staff and admin list (rows 7, 14, 17, 22) will be a dynamic server page, so this shows up as filters that "don't take" and dates that cannot be typed. The gallery hides it because its fixture backend answers at once. The tests mock `useRouter().replace` so that it updates the params synchronously (`paging.test.tsx:40`), and the `pending.test.tsx` mock never re-renders with stale params, so no test can catch it.

**Suggested fix**: Keep the latest intended address in the hook and start each write from it. Either use `useOptimistic` over the search params string (React 19, set inside the same transition), or use a ref updated on every `write` and cleared when `searchParams` catches up. Give the inputs that optimistic value. For the date inputs, write on `blur` or once the year is complete rather than on every `change`. Add a test whose router mock does not update the params until a later re-render, and check that two quick filter changes both reach the final `replace` call.

### 🟠 The date inputs show, and count as active, a range that `parseListQuery` dropped, so an unfiltered list looks filtered, `src/components/ui/dataTable/useListUrlState.ts:43`
**Problem**: The inputs show `from` and `to` when they only match the `YYYY-MM-DD` pattern (lines 43 to 46), but `parseListQuery` also drops the pair when `from >= to` (`validations/listQuery.ts:79`) and drops dates that are not real days (`2026-02-31`). `DateRange` invites the worst case: `max={to}` and `min={from}` are inclusive (`DateRange.tsx:14,23`), so a staff member can pick the same day in both fields, which is the natural way to ask for one day. The URL becomes `from=2026-12-05&to=2026-12-05`. The server drops both dates and returns the whole list, while both inputs still show 5 Dec and "Reset filters" shows because `hasActiveFilters` (line 133) counts the raw values. The same happens for a shared link with dates in the wrong order or an impossible day.

**Why it matters**: On a payments search screen, a list that claims to be filtered by date when it is not leads people to misread data (for example, "all of today's failed payments"). The parser rule itself is a recorded open decision (`## Follow-up`, "Decision for you (AC-14)"). The UI half is not recorded: the inputs and the backend call disagree, which breaks the AC-14 promise that "the browser address and the backend call agree".

**Suggested fix**: Settle the open decision first. Comparing the converted values (`from` before the exclusive `to`) makes a one day range work and is the smaller change. Whatever is decided, take the shown `from` and `to` and `hasActiveFilters` from what `parseListQuery` kept (for example, have it also return the accepted raw days), so a dropped range shows as empty inputs. Add a hook test for `from=2026-12-06&to=2026-12-05` and `from=2026-02-31`.

## Minor

### 🟡 `StatusBadge` throws for a status that matches a built-in object property name (`constructor`, `toString`, `__proto__`), `src/components/ui/StatusBadge.tsx:11`
**Problem**: `STATUS_TONES[kind][status.toLowerCase()]` reads a plain object, so `'constructor'` returns `Object` and `'__proto__'` returns `Object.prototype`. Both are truthy, so `<Badge tone={...}>` runs `TONES[tone]` → `undefined`, and the destructuring at `Badge.tsx:16` throws a TypeError.
**Why it matters**: AC-7 says an unknown status "never throws". The value comes from the API (and later possibly from a URL filter echoed back). The odds are low, but one bad value takes down a whole list render.
**Suggested fix**: Use `Object.hasOwn(STATUS_TONES[kind], key) ? ... : undefined` (or a `Map`), and add `constructor` and `__proto__` to the unknown status test.

### 🟡 The table and the server use two different sort allowlists, `src/components/ui/dataTable/useListUrlState.ts:33`
**Problem**: The client builds its allowlist from "every column without `enableSorting: false`", while the server page passes the backend allowlist constant to `parseListQuery`. The gallery already shows them drifting apart: the `actions` column in `PaymentsDemoTable.tsx:43` has no `enableSorting: false`, so `?sort=actions` counts as an active sort on the client (the "Reset filters" button shows) while `TableDemo` drops it. If a future list forgets `enableSorting: false` on a column that is not in the backend allowlist, the header gets a sort button and an arrow, the server ignores the sort, and the rows stay unsorted under a "sorted" header.
**Why it matters**: AC-14 makes `parseListQuery` the single gate, but the table's half of the gate depends on a convention that the gallery itself does not follow.
**Suggested fix**: Give `DataTable` a `sortAllowlist` prop (the same constant the server page passes), use it in `parseListQuery`, and derive each column's `enableSorting` from it.

### 🟡 The sticky table header never sticks, `src/components/ui/Table.tsx:14`
**Problem**: `TableHead` is `sticky top-0` (line 38), but `Table` wraps the `<table>` in `overflow-x-auto`. Setting `overflow-x: auto` turns the wrapper into a scroll container on both axes, so sticky positioning is measured against a wrapper that never scrolls vertically. The header scrolls away with the page.
**Why it matters**: The spec component table promises a sticky header, and a 100 row compact staff list loses its column labels.
**Suggested fix**: Give the wrapper a max height (so it scrolls vertically itself), or drop the sticky claim. Note that `overflow-x: clip` keeps sticky working but loses horizontal scrolling.

### 🟡 The tooltip cannot be hovered (WCAG 1.4.13), `src/components/ui/Tooltip.tsx:33`
**Problem**: The tooltip sits `mb-2` (8px) above the trigger. Moving the pointer from the trigger toward the tooltip crosses that gap, fires `mouseleave` on the wrapper and closes the tooltip.
**Why it matters**: Content on hover must stay open while the pointer moves onto it (1.4.13 Content on Hover or Focus, AA). The spec targets WCAG 2.2 AA.
**Suggested fix**: Replace the margin with transparent padding on the tooltip side (so the hover area has no gap), or close after a short delay that is cancelled on `mouseenter` of the tooltip.

### 🟡 A theme change from another tab or from the system setting animates, `src/lib/theme.ts:111`
**Problem**: Only `writeThemePreference` calls `holdTransitions`. `handleThemeStorageEvent` (line 111) and the system change path in `ThemeSync.tsx:16` call `applyTheme` directly, so every `motion-safe:transition-colors` element animates its colour over 150ms.
**Why it matters**: AC-16 and the key invariants say "a theme switch never animates".
**Suggested fix**: Move `holdTransitions()` into `applyTheme`, or call it in the storage and system change paths, but not on the first `sync()` on mount.

### 🟡 `parseListQuery` lets a page number of any size through to the backend, `src/validations/listQuery.ts:15`
**Problem**: `wholeNumber` takes any string of digits, so `?page=99999999999999999999` becomes `1e20`, a number past `Number.MAX_SAFE_INTEGER`, and it reaches the backend call. There `(page - 1) * limit` overflows integer offset types.
**Why it matters**: This function is the documented gate for untrusted address input. The backend may validate the value, but the gate should not send a value no list can have.
**Suggested fix**: Accept the page only when `Number.isSafeInteger`, or cap it (for example at 1e6) and fall back to the default otherwise, then add a test.

### 🟡 The past the end state shows a pager that points further past the end, `src/components/ui/dataTable/DataTable.tsx:76`
**Problem**: With `?page=99` and 3 pages, `Pagination` still draws "Previous page" linking to page 98, and `pageWindow(99, 3)` gives `1 … 3`, which hides page 2 behind a gap.
**Why it matters**: The past the end view exists to get people back, but its pager sends them to another empty page.
**Suggested fix**: Clamp the page passed to `Pagination` to `totalPages` while `pastTheEnd` is true (so Previous goes to the last real page), or hide Previous in that state. The `pastTheEnd.test.tsx:86` "keeps the pager" test should check where Previous links.

### 🟡 The palette scan misses a short hex or an `rgb()` value in a style string, `src/styles/paletteScan.test.ts:10`
**Problem**: `HEX` only matches 6 or 8 digit hex, or a 3 or 4 digit hex inside `[...]`. So `style={{ color: '#fff' }}` or `'rgb(0 0 0)'` in a component passes. AC-2 says the scan fails on "a hex value written in a class or style string".
**Why it matters**: It is the one test that keeps colour out of components, so a gap here lets a hard coded colour into a single mode.
**Suggested fix**: Also match a bare `#[0-9a-f]{3,4}\b` in tokens (keep the `href` and `id` exemptions) and `rgb(`/`hsl(`/`oklch(` in non CSS sources, and add cases to the "catches" tables.

## Nits
- ⚪ `src/components/ui/DropdownMenu.tsx:12`, a `tone: 'danger'` item loses its `text-danger` when it has focus, because `data-focus:text-accent-foreground` is more specific. Add `data-focus:text-danger` for that tone.
- ⚪ `src/lib/theme.ts:70`, when two theme switches happen within two frames, the first switch's frame callback removes `data-theme-switching` early, so the second switch can animate for a frame. Keep a counter or a token for the latest switch.
- ⚪ `src/test/classScan.ts:3`, the three scans now import the `typescript-6` alias, which AGENTS.md says to drop once `openapi-typescript` supports TypeScript 7. Mention this in that gotcha, or move the scans to `typescript` (7).
- ⚪ `src/components/shells/UserBadge.tsx:12`, below `sm` the name is hidden and the avatar is `aria-hidden`, so phone users of a screen reader get no "signed in as". Keep the name `sr-only` instead of `hidden`.
- ⚪ `src/components/ui/Pagination.tsx:12`, `pageWindow` can put a gap where exactly one page is hidden (`1 … 3 4 5` for page 4 of 7). Showing that page costs the same width.
- ⚪ `src/components/ui/NavDrawer.tsx:22`, overlays portalled to `body` (the drawer, the filter sheet, menus) always get the comfortable density variables, even when opened from a compact shell. This is fine today, but worth one line in `design.md`.

## Strengths
- One scenario table runs through both the head script and `lib/theme.ts`, and covers throwing storage, a missing `matchMedia` and a throwing `matchMedia` (`lib/theme.test.ts`). The store notifies listeners before it tries storage, so two toggles stay in step even with a failing `localStorage`. The server snapshot of `null` avoids a wrong first frame. This is a careful, correct theme design that keeps pages prerendered.
- `parseListQuery` handles untrusted input well: real calendar day validation, reserved keys that a filter cannot overwrite, the first value of a repeated key wins, and a test case for each.
- The scans walk the TypeScript syntax tree for string and template parts, not regular expressions over the raw text, and each rule has "catches" and "allows" tests, so an empty or broken scan cannot pass by accident.
- `Pagination` attaches no handler without `onNavigate` (tested), so a server file can draw it, and the server and client boundary is respected throughout: `IconName` strings, a client column wrapper, a toggle with no props.
- `formatMoney` uses `BigInt` and a decimal string with `Intl.NumberFormat`, and it refuses a number that is not a whole number instead of showing a wrong amount.
- The gallery guard is tested with `vi.stubEnv` and was also checked against a real `pnpm start` (404).

## Test coverage
Coverage is broad: every component has a test with axe, and the theme, tokens, contrast, the scans, `parseListQuery`, the shells and the table all have focused suites tagged with their ACs. The gaps match the findings:
- No test exercises a navigation that stays pending with stale search params. The router mocks update the params at once, so the lost write race and the inputs jumping back cannot fail any test.
- No hook test covers dates that are shown but dropped (`from` after `to`, the same day twice, `2026-02-31`). The existing date test only checks the pattern.
- The `StatusBadge` unknown status test uses only `chargeback`. Nothing covers a status that matches a built-in object property name.
- No test checks that the client sort allowlist matches the server's, or where Previous links in the past the end state.
- Sticky header behaviour and tooltip hoverability need a real browser, so they are outside what jsdom can show. The browser check in task 13 did not include either.
