import { vi } from 'vitest'

/**
 * jsdom has no `matchMedia`, and `vitest.setup.ts` adds none on purpose, so each test says what it
 * needs. This one answers every query the same way and has all four listener methods, because
 * Headless UI dialogs ask about a coarse pointer and the theme code asks about the colour scheme.
 */
export const stubMatchMedia = (matches = false) => {
	vi.stubGlobal('matchMedia', () => ({
		matches,
		addEventListener: () => {},
		removeEventListener: () => {},
		addListener: () => {},
		removeListener: () => {},
	}))
}
