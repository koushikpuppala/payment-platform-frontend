# Design System: Payment Platform
**Optional Stitch reference:** project `8109587367362789494` (nothing depends on it)

The single source of truth for how the Payment Platform frontend looks. Colour values are mirrored in `src/styles/globals.css` (a light block and a dark block) and a unit test fails when the two disagree. The look is approved from the rendered pages of the development only `/design` gallery, not from an outside tool. A Stitch project exists only as an optional reference and never changes the code by itself. Spec: [0004](docs/specs/0004-design-system-ui-foundation/index.md).

## 1. Visual Theme & Atmosphere

A calm, trustworthy payments product with **three colour modes: Light, Dark and System**. System is the default and follows the device setting. The person can pick Light or Dark with the theme switch, and the choice is remembered in the browser.

- **Light:** a soft, cool off white canvas with crisp white panels sitting on it, thin hairline borders and almost no shadow.
- **Dark:** a deep slate blue canvas, never pure black. Panels and overlays are a step lighter than the page, so depth comes from lighter surfaces and not from shadow.

In both modes one confident indigo accent marks the main action and nothing else, so a person always knows where to click. Status colours (green, amber, red, sky) live apart from the accent and always come with a text label and an icon, never colour alone.

Tokens are named by role (`background`, `card`, `primary`) and defined in both modes, so a component never branches on the mode.

Two densities share the same parts, in either mode:
- **Comfortable** (customer): large, easy to tap, roomy rows, 16px body text. Made for a phone, paying one invoice.
- **Compact** (staff and admin): tight rows and 14px body text, so many payments fit on one screen. Made for scanning and searching.

## 2. Color Palette & Roles

One token per row. The `Token` column is the CSS custom property name without the leading dashes. The `Light` and `Dark` columns are the values in each mode.

| Token | Role | Light | Dark |
|---|---|---|---|
| `background` | Page background | `#F8F9FC` | `#0B1020` |
| `foreground` | Body text | `#0F172A` | `#E6E9F2` |
| `card` | Panels, tables | `#FFFFFF` | `#131A2E` |
| `card-foreground` | Text on a card | `#0F172A` | `#E6E9F2` |
| `overlay` | Dialogs, menus, popovers, tooltips, toasts | `#FFFFFF` | `#1A2240` |
| `scrim` | Dimmer behind dialogs and drawers (used at 60% opacity) | `#0F172A` | `#05070F` |
| `muted` | Quiet surface, inset wells, table headers | `#EEF0F6` | `#1B2340` |
| `muted-foreground` | Hints, captions and placeholders | `#5B6475` | `#A3ACC4` |
| `border` | Hairline dividers | `#E2E5EE` | `#2A3354` |
| `input` | Control borders (3 to 1) | `#80879A` | `#6B7596` |
| `primary` | Primary action | `#4F46E5` | `#818CF8` |
| `primary-foreground` | Text on primary | `#FFFFFF` | `#0B1020` |
| `primary-ink` | Link and accent text | `#4338CA` | `#A5B4FC` |
| `accent` | Hover and selected surface | `#EEF2FF` | `#1E2750` |
| `accent-foreground` | Text on accent | `#3730A3` | `#C7D2FE` |
| `ring` | Focus ring | `#4F46E5` | `#818CF8` |
| `success` | Paid, healthy, succeeded (ink) | `#166534` | `#86EFAC` |
| `success-soft` | Tint behind success | `#DCFCE7` | `#0F2A1A` |
| `warning` | Pending, degraded (ink) | `#92400E` | `#FCD34D` |
| `warning-soft` | Tint behind warning | `#FEF3C7` | `#2B2008` |
| `danger` | Failed, down, errors (ink) | `#B91C1C` | `#FCA5A5` |
| `danger-foreground` | Text on a filled danger button | `#FFFFFF` | `#0B1020` |
| `danger-soft` | Tint behind danger | `#FEE2E2` | `#2D1115` |
| `info` | Created, informational (ink) | `#075985` | `#7DD3FC` |
| `info-soft` | Tint behind info | `#E0F2FE` | `#0A2433` |

In dark the primary button is a light indigo with dark text, which is why `primary-foreground` flips. A filled danger button flips the same way (`danger-foreground` on `danger`). A secondary button is `card` with an `input` border and `foreground` text. The neutral tone is `muted` with `muted-foreground`. Status badges keep the same shape in both modes: a soft well, a light or deep ink label and a leading icon.

Density variables are not colour tokens and are set per shell, the same in both modes: `--control-h` 44px (comfortable) or 36px (compact), `--row-h` 56px or 40px, `--text-body` 16px or 14px, `--pad-card` 24px or 16px, `--gap-section` 32px or 24px.

## 3. Typography Rules

**Inter**, one family for everything, loaded as a committed variable font. Three weights: regular for body, medium for labels and table headers, semibold for headings. Money uses tabular figures so digits line up in a column, and the rupee sign renders in Inter. Letter spacing is neutral, slightly tight only on the largest headings. Body line height 1.5, headings 1.25. Page titles are one `h1` per page. Sizes follow a gentle scale from 12px captions up to 30px page titles.

## 4. Shape & Depth

Two radius steps and nothing rounder: **6px** for controls and badges, **8px** for panels, cards, dialogs and menus. Only the Switch, avatars and the spinner may be fully round. The two steps are stated here and enforced by the components, because a design tool with one roundness setting cannot hold both.

Four surface levels by role: `muted` (an inset well), `background` (the page), `card` (a panel) and `overlay` (dialogs, menus, popovers, tooltips and toasts). Panels at the `card` level are flat in both modes: a 1px `border` and no shadow. In dark, depth comes from the surface being lighter than the page. Only overlays carry a shadow, one value per mode, together with a `border`, and a dialog or drawer sits on the `scrim`.

- Light overlay shadow: `0 8px 24px -4px rgb(15 23 42 / 0.14), 0 2px 6px rgb(15 23 42 / 0.06)`
- Dark overlay shadow: `0 12px 32px -4px rgb(0 0 0 / 0.6), 0 2px 8px rgb(0 0 0 / 0.4)`

No gradients, blur or glow.

## 5. Component Stylings

* **Buttons:** 6px corners. Primary is filled indigo with `primary-foreground` text. Secondary is `card` with a visible `input` border. Ghost has no border and shows the `accent` wash on hover. Danger is filled red (`danger` with `danger-foreground` text) and is kept for actions that cannot be undone, such as a refund. Medium height follows `--control-h`, small is a fixed 32px. Loading shows a spinner and disables the button.
* **Cards and containers:** 8px corners, `card` surface, hairline border, no shadow. A card has an optional header, title, description, content and footer.
* **Inputs and forms:** a visible label above the control, 6px corners, a 1px `input` coloured border on `card`, help text below in muted ink, and the error message in danger ink with an icon. The focus ring is 2px `ring` with a 2px gap in the `background` colour.
* **Status badges:** a small pill with a soft tint, an ink label in sentence case and a leading icon. Green for paid, succeeded and healthy. Amber for pending and degraded. Red for failed and down. Sky for open and created. Grey for void, cancelled and credited.
* **Tables:** semantic table on a card, a sticky `muted` header with medium weight labels, hairline row dividers, money right aligned in tabular figures, row height from `--row-h`. On a phone the same rows become stacked record cards.
* **Dialogs and drawers:** an 8px `overlay` panel with a border and the one overlay shadow, over the `scrim`, always with a visible title. The phone navigation opens as a left drawer.
* **Alerts, empty and error states:** soft tinted background with ink text and an icon. An empty state has a lucide icon, one line of plain copy and an action. An error state always offers a retry.
* **Theme switch:** a three option segmented control with a sun, a moon and a monitor icon (Light, Dark, System), square options of `--control-h`, the selected option shown on `accent`.
* **Brand:** a text wordmark "Payment Platform" with a small lucide icon in the accent. No illustrations, no logo file.

## 6. Layout Principles

Mobile first. Content sits in a centred container with generous whitespace on the customer side and a tighter grid on the staff and admin side. Four page frames:

- **Customer shell:** a top bar (wordmark, a few links, theme switch, user menu), a centred content column. Comfortable density.
- **Staff shell:** a left sidebar with navigation, a top bar with the theme switch and the user menu, a wide content area. Compact density.
- **Admin shell:** the same frame as staff with admin links (payments, gateways). Compact density.
- **Auth shell:** a centred card on the background with the wordmark above it, the theme switch in the top right corner, no navigation.

Below the `md` breakpoint (768px) the sidebar and nav links collapse into one drawer opened from a menu button, and the theme switch moves to the drawer footer. A page never scrolls sideways at 360, 768 or 1280 wide. Spacing uses a 4px base unit with the steps 0, 0.5, 1, 1.5, 2, 3, 4, 6, 8, 12 and 16 only. Page gutters are 16px below `md`, 24px at `md` and 32px at `lg`.

## 7. Rules for Generated Screens

These rules apply to every coded screen, and to any Stitch screen drawn as a reference, in both modes.

- Light and Dark are both first class. A screen is drawn once per mode with the same layout, only the colours change.
- One accent colour, indigo, used for the primary action, links and the focus ring, never for decoration.
- Status is always a label plus an icon plus a tint. Never colour alone.
- Amounts are shown with the currency symbol, two decimals and Indian grouping for rupees (for example ₹1,23,456.00), in tabular figures.
- Use only the colours in the table above, from the column of the mode being drawn. Do not invent new ones.
- Every control shows a clear focus ring and is reachable by keyboard. Text and controls meet WCAG 2.2 AA contrast.
- Every page has one title. Use real payments copy (invoices, payments, refunds, gateways), never lorem ipsum.
- Every list shows its empty, loading and error states.
- The ten review screens are the component sheet (`/design`) and the four shells (`/design/shells/customer`, `staff`, `admin` and `auth`), each in light and in dark. Their screenshots are saved with spec 0004.

## 8. Do's and Don'ts

- Do compose pages from the shared components. Don't style a one off.
- Do keep borders hairline and panels flat. Don't add decorative shadows or gradients.
- Do keep two radius steps. Don't use fully round shapes except the Switch, avatars and spinners.
- Don't write a hex value, a Tailwind palette colour (such as `bg-red-600`) or a `dark:` variant in code. Use the tokens, which change with the mode.
- Don't put the only copy of important text in a tooltip.

## 9. Visual Quality Bar

Written here, checked by tests wherever a test can (spec 0004, AC-16).

- **Depth:** four surface levels (`muted`, `background`, `card`, `overlay`). Panels are flat with a 1px `border`. Only overlays carry a shadow, plus a `border`. Dialogs and drawers sit on the `scrim` at 60% opacity. No gradients, blur or glow. `rounded-full` only for the Switch, avatars and the spinner.
- **Motion:** two durations, 150ms (hover, press and focus colour) and 200ms (an overlay or drawer opening or closing), one easing (`ease-out`), and only `opacity`, `transform` and colour change. Every transition and animation sits behind `motion-safe:`, so with reduced motion overlays appear at once, skeletons stay still and a spinner stays visible as a still icon beside the word Loading. A theme switch never animates.
- **Spacing:** a 4px base. Padding, margin and gap use only the steps 0, 0.5, 1, 1.5, 2, 3, 4, 6, 8, 12 and 16, plus the density variables. No arbitrary values.
- **Icon only controls:** at least 32px high, and `--control-h` in the comfortable density.
