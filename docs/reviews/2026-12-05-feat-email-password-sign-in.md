# Review, feat/email-password-sign-in, 2026-12-05

**Reviewed by**: claude-opus-5-5 (fresh reviewer; author on a different session)
**Scope**: 106 files (55 source, 46 tests, docs), uncommitted (working tree vs HEAD plus untracked; generated contract files and `.claude/` ignored)
**Verdict**: Changes requested

## Summary
The change adds the frontend half of spec 0005: HttpOnly session cookies whose Max-Age comes from the backend, a `proxy.ts` that renews tokens early and passes them to the same render, a per-token refresh dedupe with a grace cache, sign in, register and sign out server actions, `SessionGate`, `UserMenu` and `RedirectSignedIn`, and forms that work without JavaScript. The code is careful and well commented. Cookie flags, `next` validation, the header rewrite, stripping browser-sent `x-pathname` and `x-auth-unavailable`, keeping tokens out of action returns and logs, and keeping `redirect` out of `try` are all done correctly and tested. Four problems need fixing before merge. The rightmost `x-forwarded-for` can be set by the browser when Next is reachable directly. Backend calls have no timeout, and the proxy waits on them before every page. `getCurrentUser` treats "backend down" the same as "signed out". And the layout-level `SessionGate` does not protect pages the way AGENTS.md says it does.

## Major

### 🟠 Rightmost `x-forwarded-for` is chosen by the browser when no proxy appends one, `src/utils/forwardedHeaders.ts:19`
**Problem**: `buildForwardedHeaders` forwards the last entry of the incoming `x-forwarded-for`. The doc comment (lines 8-11), the spec's Value sourcing row and AGENTS.md all assume that "with no proxy in front there is no header". That assumption is wrong. Next 16.5 only fills the header when it is missing (`node_modules/next/dist/server/base-server.js:620`, `req.headers['x-forwarded-for'] ??= socket.remoteAddress`). A browser that sends `X-Forwarded-For: 203.0.113.N` straight to Next therefore controls the rightmost entry. The backend then trusts it, because the service key travels with it (AC-14).
**Why it matters**: This is the documented deployment (`docker run -p 3000:3000`, and the spec says the Docker demo has no proxy). An attacker can rotate the header on every request. Each attempt then gets a fresh `loginIp`, `register` and `refresh` bucket, so the AC-13 IP limits do nothing against credential stuffing across many emails. Only the per-email limit is left. The same forged value is also written to `sessions.ip_address`, which row 13 audit will rely on.
**Suggested fix**: Do not trust a client-supplied header unless a known proxy is in front. Either add a setting for the number of trusted proxy hops (0 means ignore `x-forwarded-for` and send nothing, or send Next's own socket address), or require the deployment to put a proxy in front that overwrites the header, and make the README and Docker setup say so. Correct the comment and the spec's Value sourcing row. Add a test where a browser-sent XFF reaches Next with no proxy in front.

### 🟠 No timeout on backend calls, and the proxy waits on the refresh before every page, `src/lib/rawBackendFetch.ts:18`
**Problem**: `rawBackendFetch` calls `fetch` with no `AbortSignal`. `proxy.ts:97` waits for `sharedRefresh(...)` before any page renders. While that call is in flight, `sharedRefresh` stores the entry with `until = Infinity` (`src/lib/sharedRefresh.ts:30`), so every later request with the same refresh token waits on the same hung promise.
**Why it matters**: Suppose the backend accepts connections but stops answering (GC pause, database pool exhausted, half-open load balancer). Every page and prefetch for that user then hangs until undici's default headers timeout of about 300 s. The AC-18 rule "5xx or no network shows a retry" never fires, because the call neither fails nor answers. `getCurrentUser`, `UserMenu` and the server actions use the same fetch and hang the same way.
**Suggested fix**: Give `rawBackendFetch` a short timeout, for example `AbortSignal.timeout(...)` combined with any caller signal, around 5 s for refresh. Map the abort to the existing synthetic `NETWORK_ERROR` 503, so the proxy takes its `x-auth-unavailable` branch and `sharedRefresh` drops the entry as transient. Add a test with a fetch that never resolves.

### 🟠 Backend outage or 429 on `/auth/me` signs the user out of the UI, `src/actions/auth/getCurrentUser.ts:21`
**Problem**: `getCurrentUser` returns `null` for every failure: `NETWORK_ERROR`, `INTERNAL_ERROR`, `SERVICE_UNAVAILABLE` and `RATE_LIMITED`, not only 401 `UNAUTHORIZED`. `SessionGate` (`src/components/auth/SessionGate.tsx:20`) reads `null` as "revoked or suspended" and redirects to `/sign-in?next=...`. The `x-auth-unavailable` retry is shown only when the proxy itself had to refresh. The usual case, an access token that is still valid with no refresh needed, never gets it. The test `getCurrentUser.test.ts:68` locks this behaviour in.
**Why it matters**: Any backend blip sends signed-in users to the sign-in form, where `RedirectSignedIn` also sees `null` and shows the form. Signing in then fails with "service not reachable". The spec's failure model (AC-18: 5xx keeps the session and shows a retry) and the frontend API table (`getCurrentUser`: "401 gives null") both say only 401 means signed out. It gets worse in the documented no-proxy deployment: every user's `/me` counts against the Next server's single IP `default` budget. One busy minute produces 429s, and the 429s bounce everyone to sign in.
**Suggested fix**: Return a three-way result: user, signed out (401 `UNAUTHORIZED` only), or unavailable (anything else). `SessionGate` should show `SessionUnavailable` for unavailable and redirect only for signed out. `UserMenu` and `RedirectSignedIn` can treat unavailable as "draw nothing". Change the test to assert the new split.

### 🟠 `SessionGate` in the layout does not gate pages on soft navigation, and does not stop the page from rendering, `src/app/(customer)/layout.tsx:17` (same in `(staff)` and `(admin)`)
**Problem**: The three protected layouts wrap `{children}` in `SessionGate`, and AGENTS.md says this "redirects a dead session to sign in". The installed Next docs (`node_modules/next/dist/docs/app/guides/authentication.md:1355-1361`) warn about exactly this pattern. Layouts do not re-render on client-side navigation. A layout that hides `children` also "does not stop them from running or from appearing in the RSC Payload", because the router renders route segments on its own.
**Why it matters**: Take a revoked or suspended session whose access token is still valid (up to 15 minutes). On soft navigation between `/invoices` and `/invoices/1`, or between staff pages, the gate never runs. Even on a full load, the page segment runs in parallel with the gate. The backend still refuses data calls, so nothing leaks today with placeholder pages. Rows 7, 14 and 22 will build real pages on the documented promise. Their loaders will run with a dead token and render a 401 error state instead of redirecting, and any page content that does not depend on the backend reaches the RSC payload.
**Suggested fix**: Add a `requireUser()` helper (server-only, built on the cached `getCurrentUser`) that redirects with the `x-pathname` value. Call it in each protected page or in the data access layer, where the data is read. Keep the layout for `UserMenu`, or keep `SessionGate` as a first-load convenience only. Update AGENTS.md so later rows know where the real check lives.

## Minor

### 🟡 A refresh that fails with 400 or another 4xx leaves the user stuck on "still signed in", `src/proxy.ts:144`
**Problem**: Every outcome other than `INVALID_REFRESH_TOKEN` and `ACCOUNT_SUSPENDED` falls through to `default`, which sets `x-auth-unavailable` and keeps the cookies. A corrupted or oversized `pp_refresh` (the DTO allows at most 512 characters) gets 400 `VALIDATION_FAILED`. A misconfigured service key gets 401 `UNAUTHORIZED`. `sharedRefresh` also treats both as transient, so every request calls the backend again.
**Why it matters**: The protected pages show "We cannot check your session right now. You are still signed in" forever. The only way out is to open `/sign-in` by hand.
**Suggested fix**: Treat `VALIDATION_FAILED` like `INVALID_REFRESH_TOKEN` (clear the cookies and sign in again). Keep `default` for `NETWORK_ERROR`, 5xx and `RATE_LIMITED`. Log `UNAUTHORIZED` from the refresh call, because it means the service key is wrong.

### 🟡 Matcher lets dotted paths and `api/health*` skip the proxy entirely, `src/proxy.ts:155`
**Problem**: `.*\.[A-Za-z0-9]+$` excludes any path that ends in a dot segment, and `api/health` excludes any path that starts with it (`/api/healthz`, `/api/health-admin`). On those paths there is no protected-prefix redirect and no refresh. `x-pathname` and `x-auth-unavailable` also pass through exactly as the browser sent them.
**Why it matters**: A future `/invoices/[number]` with ids like `INV-2026.01`, or any page route with a dot, skips the proxy. A browser can then send `x-auth-unavailable: 1`, and `SessionGate` shows "you are still signed in" instead of redirecting. Low impact today, but it breaks the invariant that layouts may trust these headers.
**Suggested fix**: Anchor the health exclusion (`api/health$`) and limit the static exclusion to known asset extensions. Alternatively, strip the two trusted headers in a place that cannot be skipped, or have `SessionGate` treat the header as advisory.

### 🟡 Sign-in fallback form is swapped for a new instance, losing typed or autofilled input, `src/app/(auth)/sign-in/page.tsx:34`
**Problem**: The `Suspense` fallback is a full `SignInForm`. The streamed `SignInContent` renders a different `SignInForm` instance in a different tree position (separate `useState` and `useId`), and React replaces the fallback DOM when it reveals the boundary. The ids do not collide, but any value in the fallback inputs (fast typing on a slow link, or a password manager filling on load) and the focus are thrown away.
**Why it matters**: Users intermittently see their autofilled credentials disappear, or the field they had focused lose focus. The page test only checks the element tree, so it cannot catch this.
**Suggested fix**: Render one static form outside `Suspense`. Put only the parts that depend on the request (the hidden `next` input and the suspended `Alert`) inside a small `Suspense` with a `null` fallback, nested inside the form. The fields never swap, and the Referer fallback still covers the case with JavaScript off.

### 🟡 Sign in drops backend field errors, `src/actions/auth/signIn.ts:35`
**Problem**: `register` maps `VALIDATION_FAILED` errors onto fields with `backendFieldErrors`, but `signIn` returns only the alert.
**Why it matters**: AC-20 asks for inline messages from `VALIDATION_FAILED` on both forms. When the frontend and backend rules drift (an email the backend refuses), sign in shows a generic alert with no field marked.
**Suggested fix**: Return `fieldErrors: backendFieldErrors(result.errors)` for `VALIDATION_FAILED`, as `register` does, and add a test.

### 🟡 The grace cache hands a full new refresh token to any duplicate, contrary to the spec's security model, `src/lib/sharedRefresh.ts:30`
**Problem**: Any request that presents the old refresh token within 10 seconds of a rotation gets the stored outcome, including the new refresh token (written by `Set-Cookie` in `proxy.ts`). The spec's Security model says a party presenting the previous token inside the window "receives a 15 minute access token (never a new refresh token)". The backend enforces that, but this cache goes around it.
**Why it matters**: A stolen previous token used within the window gets a durable credential instead of a 15-minute one. Reuse detection still ends the session once the two holders collide, so the impact is limited, but the documented guarantee does not hold.
**Suggested fix**: Either answer duplicates with `refreshToken: null` (the first response already set the new refresh cookie), or write the deviation into the spec as an accepted limit with its reason (recovering a duplicate whose first response was aborted).

### 🟡 Refresh cache scans the whole map on every call, and keeps tokens in memory until the next call, `src/lib/sharedRefresh.ts:26`
**Problem**: Each call walks every entry to expire old ones, which is O(n) per refresh. Entries hold live tokens and are only removed when another refresh arrives. A flood of requests with random `pp_refresh` values and no access cookie creates one entry and one backend call per request. Each 401 is kept for 10 seconds, so n grows with the request rate.
**Why it matters**: The cost per request grows with attack traffic. It is bounded by the 10-second window, but it sits in the proxy hot path.
**Suggested fix**: Expire with a per-entry `setTimeout(...).unref()`, or keep entries in insertion order and stop at the first one that has not expired. Consider a size cap.

### 🟡 Several tests assert mocks or lock in the wrong behaviour
**Problem**:
- `src/actions/auth/signOut.test.ts:35` ("fails quietly") mocks `endExistingSession` to resolve `undefined`, which is the same as the success case. It proves nothing about the backend being down. The real coverage is in `endExistingSession.test.ts`.
- `src/test/sessionBoundary.test.ts:74` scans log calls with `/console\.\w+\([^)]*\)/`. The match stops at the first `)`, so `console.error('x', describe(token))` and multi-line calls are only partly checked.
- `src/actions/auth/getCurrentUser.test.ts:68` locks in "unreachable means null" (see the Major above).
- Nothing tests a refresh that hangs, a refresh that answers 400, a spoofed browser XFF with no proxy, or a page segment under a dead session on soft navigation.

**Why it matters**: 1,138 passing tests give more confidence than they should on exactly the failure paths that matter for GA authentication.
**Suggested fix**: Replace the signOut test with one that runs the real `endExistingSession` against a fetch that fails. Make the log scan match balanced parentheses, or use a lint rule. Add the four missing cases.

## Nits
- ⚪ `src/components/ui/TextField.tsx:50`: the password stays `type='text'` when the form is submitted while revealed. Some browsers then save it in plain autofill history. Reset `revealed` on submit.
- ⚪ `src/proxy.ts:124`: on `/sign-in`, an `ACCOUNT_SUSPENDED` refresh clears the cookies but does not add `reason=suspended`, so the suspended notice is not shown there.
- ⚪ `AGENTS.md:109`: says "a 5xx or no network keeps the cookies". The code also treats `RATE_LIMITED` (and any other code) that way. Document the real rule.

## Strengths
- The cookie layer is right: one `sessionCookieOptions` shared by the proxy and the actions, Max-Age taken straight from the backend's `*ExpiresIn`, HttpOnly, SameSite Lax, Path `/`, Secure in production. The grace answer leaves `pp_refresh` alone in both places.
- `safeNextPath` checks both the raw and the decoded value (single leading `/`, no `//`, no backslash, no control characters, protected prefix on segment boundaries). It is applied on both sides, including the Referer fallback, and tested with the hostile values the spec lists.
- The proxy overwrites `x-pathname` and deletes a browser-sent `x-auth-unavailable` on every matched request. The auth-page branch avoids the redirect loop. The header rewrite with `withCookies` keeps other cookies, and the tests check what the page will see (`x-middleware-request-*`), not mocks.
- Server actions keep `redirect` outside `try`, never return a token or password (a test checks this), and end the old session only after the backend accepts the credentials.
- `refreshSession` has its own client with no bearer and no `cookies()`, so the proxy can call it safely.
- The show-password button follows the right pattern (fixed label plus `aria-pressed`, `type='button'`, `FOCUS_RING`), and the auth shell header fix came from a real browser axe run.

## Test coverage
Coverage is wide: the proxy's early refresh, header rewrite, grace answer, dedupe, late duplicate, every failure branch and the matcher; `safeNextPath` and `nextFromReferer`; cookie options; the actions' order of operations and leak checks; the layouts and gate; and axe on every component. The gaps are failure modes, not happy paths: a backend call that hangs, a 400 or 401 refresh outcome, a browser-forged `x-forwarded-for` with no proxy in front, `/auth/me` failing for reasons other than 401, the sign-in fallback swap with input already in it, and the layout gate under soft navigation. A few tests assert mocks (signOut "fails quietly") or lock in behaviour this review asks to change (`getCurrentUser` unreachable means null).
