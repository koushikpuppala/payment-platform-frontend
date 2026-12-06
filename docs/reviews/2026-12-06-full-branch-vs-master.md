# Review, chore/quality-review-and-handover, 2026-12-06

**Reviewed by**: claude-opus-5-5 (author on another model)
**Scope**: 528 files, branch vs master (merge base e60a047, committed plus uncommitted; lock files, openapi.json and src/types/openapi.generated.ts skipped)
**Verdict**: Changes requested

## Summary
The branch builds the whole frontend on top of the template: sign in and sessions (spec 0005), the design system (spec 0004), customer invoices, Pay, payment status and Try again (spec 0006 and 0008 D), account recovery and the account page, staff payment search (spec 0007), and the admin dashboard, payments, gateways, reconcile and refund screens (spec 0008 G). The session core is careful and well tested: HttpOnly cookies, one refresh per token, a page level `requireUser({ roles })` with a scan test, open redirect checks on `next`, id checks before every path, and an allowlist of checkout hosts. The suite (169 files, 1390 tests), `pnpm typecheck` and `pnpm check` all pass. No blocker was found. The headline problems are a primary nav link that always 404s, reset and verify pages that do not meet the spec's "works without JavaScript" rule and hide a missing token error, and "Sign out of all devices" reporting success when the backend did not sign anything out.

## Major

### 🟠 The customer "Payments" link in the main nav always lands on a 404, `src/constants/navigation.ts:9`
**Problem**: `NAV_ITEMS.customer` links to `ROUTES.payments` (`/payments`), but the only page under it is `src/app/(customer)/payments/[id]/page.tsx`. There is no `/payments` index page, so every customer who clicks the second item of their nav (desktop links and the mobile drawer) gets a not found page. `src/constants/navigation.test.ts:26` asserts the href exists in the list, which locks the dead link in instead of catching it.
**Why it matters**: This is on every customer page in production, the area real payers use. A broken main nav item reads as a broken product.
**Suggested fix**: Either remove the item until a customer payment list exists, or add a `/payments` page (a list of the customer's payments, or a redirect to `/invoices`). Add a test that every nav href matches a real `page.tsx` (the protected pages scan already walks `src/app`, so it can check this too).

### 🟠 Reset and verify do not work without JavaScript, and a missing reset token fails with no visible error, `src/actions/account/resetPassword.ts:27`
**Problem**: Spec 0007 child 0002 AC-11 says "All forms work without JavaScript". `/reset-password` and `/verify-email` read `token` inside `Suspense`, so without JavaScript the visitor only ever sees the fallback form with `token=''` (`src/app/(auth)/reset-password/page.tsx:22`, same in `verify-email/page.tsx`). Sign in solved the same problem by reading `next` from the Referer, but these two pages send `Referrer-Policy: no-referrer` (`next.config.ts:11`), so no Referer comes back either. On top of that, when the token is missing or longer than 200 characters, `resetPassword` returns `fieldErrors.token`, and `ResetPasswordForm` only shows `password` and `confirmPassword` errors. The person types a new password twice, presses the button, and nothing on the page says why it did not work. This also happens with JavaScript on when someone opens `/reset-password` from a cut link. `verifyEmail` maps the same case to `TOKEN_INVALID`, so the two actions disagree.
**Why it matters**: A locked out customer on a strict browser, or with a mangled link, cannot reset their password and gets no feedback. It is a stated acceptance criterion that is not met.
**Suggested fix**: Send `Referrer-Policy: same-origin` on these two pages instead of `no-referrer` (the token still never reaches another site), and let both actions fall back to the token from the same origin Referer when the hidden field is empty, the way `signIn` uses `nextFromReferer`. In `resetPassword`, turn a token validation failure into the same `TOKEN_INVALID` error `verifyEmail` returns, so the "Ask for a new link" path shows. Add tests for the empty token and the no JavaScript path.

### 🟠 "Sign out of all devices" says nothing when the backend did not sign anything out, `src/actions/account/signOutEverywhere.ts:14`
**Problem**: The action ignores the result of `POST /auth/logout-all`, clears this browser's cookies and redirects to sign in every time. On a network failure, a timeout, a 5xx or a 429, no session was revoked, including this device's own refresh token, which stays live on the backend because only the local cookie was dropped. The test (`src/actions/account/account.test.ts:114`) asserts this silent behaviour.
**Why it matters**: The form's own text says to use it "if you think someone else has your session". A person who presses it during a backend hiccup leaves believing the attacker is out, while every session, the attacker's included, keeps working.
**Suggested fix**: When the call fails, do not report success: return a form state with an error ("We could not sign out your other devices. Try again.") and keep the person signed in so they can retry, or at least still end this device's session with `endExistingSession()` and say clearly that other devices were not signed out. Switch on `result.code` with a `default` branch, and change the test to cover both outcomes.

## Minor

### 🟡 A dead session on the reset, verify or forgot page is sent to sign in with the token in the address, `src/proxy.ts:29`
**Problem**: `isAuthPage` covers only `/sign-in` and `/register`. For any other path, a refresh answered `INVALID_REFRESH_TOKEN` redirects to `/sign-in?next=<path and query>` (`src/proxy.ts:140`), even when the path is not protected. A browser that still holds a revoked refresh cookie (for example after a password change or "sign out of all devices" elsewhere) and opens a verify or reset link is moved to `/sign-in?next=%2Fverify-email%3Ftoken%3D...`. `safeNextPath` then drops that `next`, so the link does nothing, and the token now sits in a URL that the request log filter and the `no-referrer` header do not cover.
**Why it matters**: It breaks the mailed links for a realistic group of users and weakens the AC-11 promise to keep tokens out of logs.
**Suggested fix**: Redirect to sign in only for `isProtectedPath(pathname)`. For every other path, clear the dead cookies and let the page render, as the auth page branch already does.

### 🟡 A transient refresh failure hides a session whose access token still works, `src/proxy.ts:149`
**Problem**: The refresh starts when the access token has under 60 seconds left. If that refresh fails for a transient reason, the proxy sets `x-auth-unavailable`, and `getCurrentUser` answers `unavailable` before it looks at the still valid access cookie. The page shows `SessionUnavailable` although the backend would have accepted the token.
**Why it matters**: A short backend blip near the end of every 15 minute window turns working pages into a retry screen.
**Suggested fix**: Set the header only when the access token is missing or already expired. When it is still valid, proceed without the header and let the next request retry the refresh.

### 🟡 The refund and gateway forms clear what the admin typed after every submit, `src/components/admin/RefundForm.tsx:17`
**Problem**: Both forms are uncontrolled `<form action>` forms. React 19 resets the fields of such a form after the action finishes, whatever it returned. After "Enter an amount like 250" or `REFUND_EXCEEDS_REFUNDABLE`, the amount, attempt and reason are gone. In `GatewayForm` (`src/components/admin/GatewayForm.tsx:18`) a refused save snaps the switch and weight back to the saved values while the error is shown, so the screen no longer shows what was refused.
**Why it matters**: Money forms that lose input on error invite retyping mistakes.
**Suggested fix**: Return the submitted values in `AdminFormState` and use them as `defaultValue`, or make the fields controlled, as `TextField` already is in the account forms.

### 🟡 After a refused refund, a corrected amount may be refused as an old page, `src/app/(admin)/admin/payments/[id]/page.tsx:38`
**Problem**: The idempotency key is made once per render and only changes after `revalidatePath`, which runs only on success. If the backend stores the idempotency record for a 422 answer, resubmitting the same key with a corrected amount answers `IDEMPOTENCY_KEY_REUSED`, shown as "This page is out of date. Refresh it". I could not confirm from this repo whether the backend stores refused answers, so treat this as a risk to verify.
**Why it matters**: The admin is told to refresh for a mistake that a corrected amount should fix.
**Suggested fix**: Check the backend's `@IdempotentRoute` behaviour for 4xx answers. If it stores them, return a fresh key in the action state after a refusal (the server action can make one) and render it into the hidden field.

### 🟡 New admin and staff form controls skip the component rules, `src/components/admin/RefundForm.tsx:36`
**Problem**: `RefundForm`, `GatewayForm` and `StaffPaymentFilterForm` (`src/components/staffPayments/StaffPaymentFilterForm.tsx:34`) use native `<select>` and `<input type='checkbox'>` with no `FOCUS_RING`, instead of the Headless UI `Select`, `Checkbox` or `Switch` that `src/components/AGENTS.md` requires. Field errors are a bare `<span className='text-danger'>`, not `FieldError`, so they have no icon, are not linked to the input with `aria-describedby`, and are not announced.
**Why it matters**: Keyboard users get an inconsistent focus indicator, and screen reader users may never hear why a refund or gateway save was refused.
**Suggested fix**: Build these fields from the existing `ui/` parts (`TextField`, a `Select` field, `FieldError`), which already carry the ids, focus ring and error wiring.

### 🟡 Staff and admin payment screens say "We cannot load your invoices", `src/components/staffPayments/StaffPaymentsList.tsx:50`
**Problem**: The staff and admin payment list, and the staff review page (`src/app/(staff)/staff/payments/[id]/page.tsx:20`), reuse `InvoicesUnavailable`, whose title talks about "your invoices". The admin review uses `PaymentUnavailable`, so the two areas also disagree.
**Why it matters**: Wrong wording in an error state makes support harder and looks unfinished.
**Suggested fix**: Use `PaymentUnavailable`, or give `ErrorState` a payments list title.

### 🟡 Staff cannot start a refund, though spec 0008 F says they can, `src/app/(staff)/staff/payments/[id]/page.tsx:22`
**Problem**: Spec 0008 says refunds are "by staff or admin" and F-AC-5 says "a refund form on the staff review page", while G-AC-1 places the form on the admin review. Only the admin page draws `RefundForm`.
**Why it matters**: Either the spec or the screen is wrong, and branch staff may have no way to refund an excess collection.
**Suggested fix**: Decide which one is meant. If staff should refund, pass the same `actions` slot on the staff review; otherwise correct F-AC-5.

### 🟡 `/invoices` and `/invoices/[id]` read URL data outside their own Suspense, `src/app/(customer)/invoices/page.tsx:18`
**Problem**: With `partialPrefetching: true` (`next.config.ts:7`), Next reports URL data read outside Suspense (the known dev console warning). The list page passes `searchParams` to `InvoiceList`, which awaits it with no boundary of its own, and the detail page awaits `params` at the top (`src/app/(customer)/invoices/[id]/page.tsx:14`). The layout boundary does not count for the App Shell that partial prefetching builds per route (see `node_modules/next/dist/docs/messages/instant-shell-url-data.md`). The staff and admin lists follow the same pattern.
**Why it matters**: Not harmful in production, but these navigations are not instant and the warning hides new real ones.
**Suggested fix**: Wrap `InvoiceList` (and `StaffPaymentsList`) in a page level `Suspense` with a table skeleton, and move the `params` read of the detail pages into a child inside `Suspense`, as the Next message suggests.

### 🟡 The provider's answer to Reconcile is thrown away, `src/actions/admin/reconcilePayment.ts:40`
**Problem**: The doc comment says "The person sees what the provider said", but the action returns `{ done: true }` and drops the `ReconcileResult` body, so the button always says "Checked with the provider" whatever the provider answered.
**Why it matters**: An admin cannot tell "still pending at the provider" from "now paid" without reading the page again.
**Suggested fix**: Return the outcome from the result in the form state and show it in the success alert, or fix the comment.

### 🟡 The Cashfree sandbox checkout host is accepted in production, `src/constants/payments.ts:9`
**Problem**: `CHECKOUT_URL_PREFIXES` always includes `https://payments-test.cashfree.com/`.
**Why it matters**: A backend misconfigured with sandbox keys would send real customers to a test page that takes no money, and the frontend guard would not catch it.
**Suggested fix**: Allow the sandbox host only when `NODE_ENV` is not production, or from a server setting.

## Nits
- ⚪ `src/components/payments/PaymentStatusPoller.tsx:28`, keeps calling `router.refresh()` (two backend calls each time) while the tab is hidden; pause on `document.hidden`.
- ⚪ `src/lib/startupChecks.ts:21`, production refuses an unset `TRUSTED_PROXY_HOPS` but not an empty `BACKEND_API_KEY`, which the forwarded headers depend on.
- ⚪ `src/components/staffPayments/StaffPaymentsList.tsx:30`, the `as string` cast after a `typeof` check is redundant.
- ⚪ `src/actions/payments/createPayment.ts:9`, the `constants/routes` import sits after `utils`, unlike the other actions.

## Strengths
- The session design holds up: HttpOnly cookies with backend Max-Age, a per token shared refresh that never hands a new refresh token to a repeat, a 5 second timeout on every backend call, and a right counted `x-forwarded-for` with a startup check.
- Authorization is enforced at the page with `requireUser({ roles })`, and `src/test/protectedPages.test.ts` fails the build for a protected page that forgets it.
- Server actions validate every field with zod, check ids before they reach a path, send no amount or gateway from the browser, and only follow checkout URLs on an allowlist with a trailing slash.
- Money never touches a float (`toMinorUnits`, `formatMoney` with BigInt), and every component test runs axe.

## Test coverage
The suite is broad (169 files, 1390 tests) and passes, with typecheck and Biome clean. Actions, loaders, the proxy, refresh sharing, `safeNextPath`, `parseListQuery` and each screen have tests, plus scans for tokens, colours, spacing, motion and protected pages. Gaps: no test that each nav href has a page (the nav test locks in the dead `/payments` link); `signOutEverywhere` is tested only for the silent path; no test for a reset with an empty or missing token or for the no JavaScript reset and verify path; no test for the proxy's redirect of non protected pages on a dead session; no test that the refund and gateway forms keep values after a refusal.
