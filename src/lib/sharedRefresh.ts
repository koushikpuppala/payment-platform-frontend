import { REFRESH_GRACE_SECONDS } from 'constants/auth'
import type { RefreshOutcome, SharedRefreshEntry, SharedRefreshResult } from 'types/auth'

// One entry per old refresh token that was sent. The Next process is one Node process, so a plain Map needs no lock:
// whichever request finds no entry creates it, in the same synchronous step.
const shared = new Map<string, SharedRefreshEntry>()

// A failure that says nothing about the session (backend down, a timeout, a 5xx, rate limited) is worth trying again.
const isTransient = (outcome: RefreshOutcome): boolean =>
	!outcome.ok && outcome.code !== 'INVALID_REFRESH_TOKEN' && outcome.code !== 'ACCOUNT_SUSPENDED'

// What a repeat gets: the same answer, with the new refresh token taken out. It is worked out from the stored result
// each time and never stored on its own, so there is one source of truth.
const withoutRefreshToken = (outcome: RefreshOutcome): RefreshOutcome =>
	outcome.ok
		? {
				...outcome,
				result: { ...outcome.result, tokens: { ...outcome.result.tokens, refreshToken: null } },
			}
		: outcome

/**
 * Makes sure one refresh runs at a time per old refresh token in this Next process, and keeps its answer for the
 * backend's grace window (spec 0005 AC-18). A page and its prefetches often arrive together carrying the same old
 * token: without this the second would send a token the first just used up.
 *
 * - The caller that creates the entry starts the call and alone gets the full answer, new refresh token included
 *   (`isStarter: true`), so it is the one that sets the new refresh cookie.
 * - Every other caller, while the call is in flight or later within the window, gets the same answer with
 *   `refreshToken: null`, the shape of the backend's own grace answer, so a repeat never receives a new refresh token.
 * - The timer that removes an entry starts when the call settles, not when it starts, because the call time limit
 *   already bounds an entry in flight. The timer does not keep the process alive.
 * - A 401 or 403 answer is kept for the window and repeats get the same answer. A transient failure is deleted at
 *   once, so the next request tries again.
 */
export const sharedRefresh = (
	refreshToken: string,
	run: () => Promise<RefreshOutcome>,
): Promise<SharedRefreshResult> => {
	const existing = shared.get(refreshToken)

	if (existing)
		return existing.outcome.then(outcome => ({
			outcome: withoutRefreshToken(outcome),
			isStarter: false,
		}))

	const entry: SharedRefreshEntry = {
		outcome: run().then(outcome => {
			if (isTransient(outcome)) forget(refreshToken, entry)
			else {
				entry.timer = setTimeout(() => forget(refreshToken, entry), REFRESH_GRACE_SECONDS * 1000)
				entry.timer.unref?.()
			}

			return outcome
		}),
	}

	// If the call itself threw, nothing is kept, and every waiting caller sees the same failure.
	entry.outcome.catch(() => forget(refreshToken, entry))
	shared.set(refreshToken, entry)

	return entry.outcome.then(outcome => ({ outcome, isStarter: true }))
}

// Removes an entry only if it is still the one stored, so an old timer never deletes a newer entry.
const forget = (refreshToken: string, entry: SharedRefreshEntry): void => {
	if (entry.timer) clearTimeout(entry.timer)

	if (shared.get(refreshToken) === entry) shared.delete(refreshToken)
}

/** Empties the store and its timers. For tests only. */
export const clearSharedRefreshes = (): void => {
	for (const entry of shared.values()) if (entry.timer) clearTimeout(entry.timer)

	shared.clear()
}
