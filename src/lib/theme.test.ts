// covers: AC-15
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
	THEME_ATTRIBUTE,
	THEME_STORAGE_KEY,
	THEME_SWITCHING_ATTRIBUTE,
	themeInitScript,
} from 'constants/theme'
import type { ResolvedTheme } from 'types/theme'

type Scenario = {
	name: string
	/** What `localStorage` holds. `throws` makes every read throw. */
	stored: 'light' | 'dark' | 'garbage' | 'none' | 'throws'
	/** The device setting, or a missing or throwing `matchMedia`. */
	media: 'light' | 'dark' | 'missing' | 'throws'
	expected: ResolvedTheme
}

// One table, run through the head script and through lib/theme.ts. They must always agree.
const SCENARIOS: Scenario[] = [
	{ name: 'stored light, system on light', stored: 'light', media: 'light', expected: 'light' },
	{ name: 'stored light, system on dark', stored: 'light', media: 'dark', expected: 'light' },
	{ name: 'stored dark, system on light', stored: 'dark', media: 'light', expected: 'dark' },
	{ name: 'stored dark, system on dark', stored: 'dark', media: 'dark', expected: 'dark' },
	{ name: 'nothing stored, system on light', stored: 'none', media: 'light', expected: 'light' },
	{ name: 'nothing stored, system on dark', stored: 'none', media: 'dark', expected: 'dark' },
	{ name: 'garbage stored, system on light', stored: 'garbage', media: 'light', expected: 'light' },
	{ name: 'garbage stored, system on dark', stored: 'garbage', media: 'dark', expected: 'dark' },
	{ name: 'storage throws, system on light', stored: 'throws', media: 'light', expected: 'light' },
	{ name: 'storage throws, system on dark', stored: 'throws', media: 'dark', expected: 'dark' },
	{ name: 'no matchMedia, nothing stored', stored: 'none', media: 'missing', expected: 'light' },
	{ name: 'no matchMedia, stored dark', stored: 'dark', media: 'missing', expected: 'dark' },
	{ name: 'matchMedia throws, nothing stored', stored: 'none', media: 'throws', expected: 'light' },
	{ name: 'matchMedia throws, stored dark', stored: 'dark', media: 'throws', expected: 'dark' },
]

const arrange = ({ stored, media }: Pick<Scenario, 'stored' | 'media'>) => {
	localStorage.clear()

	if (stored === 'light' || stored === 'dark' || stored === 'garbage') {
		localStorage.setItem(THEME_STORAGE_KEY, stored === 'garbage' ? 'purple' : stored)
	}

	if (stored === 'throws') {
		vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
			throw new Error('blocked')
		})
	}

	if (media === 'missing') vi.stubGlobal('matchMedia', undefined)
	else if (media === 'throws') {
		vi.stubGlobal('matchMedia', () => {
			throw new Error('broken')
		})
	} else vi.stubGlobal('matchMedia', () => ({ matches: media === 'dark' }))
}

const loadStore = async () => {
	vi.resetModules()

	return import('lib/theme')
}

beforeEach(() => {
	document.documentElement.removeAttribute(THEME_ATTRIBUTE)
	document.documentElement.removeAttribute(THEME_SWITCHING_ATTRIBUTE)
})

afterEach(() => {
	vi.restoreAllMocks()
	vi.unstubAllGlobals()
	localStorage.clear()
})

describe('the head script and lib/theme.ts give the same answer', () => {
	it.each(SCENARIOS)('$name', async scenario => {
		arrange(scenario)
		new Function(themeInitScript)()

		const fromScript = document.documentElement.getAttribute(THEME_ATTRIBUTE)
		const { readThemePreference, resolveTheme } = await loadStore()
		const fromStore = resolveTheme(readThemePreference())

		expect(fromScript).toBe(scenario.expected)
		expect(fromStore).toBe(scenario.expected)
	})
})

describe('the theme store', () => {
	it('reads nothing stored, a garbage value and a throwing store as system', async () => {
		const { readThemePreference } = await loadStore()

		expect(readThemePreference()).toBe('system')
		localStorage.setItem(THEME_STORAGE_KEY, 'purple')
		expect(readThemePreference()).toBe('system')
		vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
			throw new Error('blocked')
		})
		expect(readThemePreference()).toBe('system')
	})

	it('saves light and dark under the key and removes the key for system', async () => {
		vi.stubGlobal('matchMedia', () => ({ matches: false }))

		const { writeThemePreference } = await loadStore()

		writeThemePreference('dark')
		expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
		expect(document.documentElement.getAttribute(THEME_ATTRIBUTE)).toBe('dark')

		writeThemePreference('system')
		expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull()
		expect(document.documentElement.getAttribute(THEME_ATTRIBUTE)).toBe('light')
	})

	it('tells every listener before it tries to save, so two toggles and the page agree', async () => {
		const { getThemeSnapshot, subscribeTheme, writeThemePreference } = await loadStore()
		const seen: string[] = []

		vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
			seen.push('storage')
			throw new Error('quota')
		})

		const first = subscribeTheme(() => seen.push(`first:${getThemeSnapshot()}`))
		const second = subscribeTheme(() => seen.push(`second:${getThemeSnapshot()}`))

		expect(() => writeThemePreference('dark')).not.toThrow()
		expect(seen).toEqual(['first:dark', 'second:dark', 'storage'])
		// Storage failed, but the choice still applies for the session.
		expect(getThemeSnapshot()).toBe('dark')
		expect(document.documentElement.getAttribute(THEME_ATTRIBUTE)).toBe('dark')

		first()
		second()
	})

	it('stops telling a listener after it unsubscribes', async () => {
		const { subscribeTheme, writeThemePreference } = await loadStore()
		const listener = vi.fn()
		const stop = subscribeTheme(listener)

		stop()
		writeThemePreference('light')

		expect(listener).not.toHaveBeenCalled()
	})

	it('holds transitions off for two animation frames after a switch', async () => {
		const frames: FrameRequestCallback[] = []

		vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) =>
			frames.push(callback),
		)

		const { writeThemePreference } = await loadStore()
		const root = document.documentElement

		writeThemePreference('dark')
		expect(root.hasAttribute(THEME_SWITCHING_ATTRIBUTE)).toBe(true)

		frames.shift()?.(0)
		expect(root.hasAttribute(THEME_SWITCHING_ATTRIBUTE)).toBe(true)

		frames.shift()?.(0)
		expect(root.hasAttribute(THEME_SWITCHING_ATTRIBUTE)).toBe(false)
	})

	it('has nothing selected on the server', async () => {
		const { getServerThemeSnapshot } = await loadStore()

		expect(getServerThemeSnapshot()).toBeNull()
	})

	it('follows a storage event for its own key, and for a cleared store', async () => {
		vi.stubGlobal('matchMedia', () => ({ matches: false }))

		const { getThemeSnapshot, handleThemeStorageEvent } = await loadStore()

		expect(getThemeSnapshot()).toBe('system')

		localStorage.setItem(THEME_STORAGE_KEY, 'dark')
		handleThemeStorageEvent(new StorageEvent('storage', { key: THEME_STORAGE_KEY }))
		expect(getThemeSnapshot()).toBe('dark')
		expect(document.documentElement.getAttribute(THEME_ATTRIBUTE)).toBe('dark')

		localStorage.clear()
		handleThemeStorageEvent(new StorageEvent('storage', { key: null }))
		expect(getThemeSnapshot()).toBe('system')
	})

	it('ignores a storage event for another key', async () => {
		const { getThemeSnapshot, handleThemeStorageEvent } = await loadStore()

		// The snapshot is read from storage once, so read it before storage changes.
		expect(getThemeSnapshot()).toBe('system')

		localStorage.setItem(THEME_STORAGE_KEY, 'dark')
		handleThemeStorageEvent(new StorageEvent('storage', { key: 'something-else' }))

		expect(getThemeSnapshot()).toBe('system')
	})
})

describe('a theme change never animates, whatever started it', () => {
	const holding = () => document.documentElement.hasAttribute(THEME_SWITCHING_ATTRIBUTE)

	it('holds transitions off when another tab changes the choice', async () => {
		vi.stubGlobal('requestAnimationFrame', () => 1)
		vi.stubGlobal('matchMedia', () => ({ matches: false }))

		const { handleThemeStorageEvent } = await loadStore()

		localStorage.setItem(THEME_STORAGE_KEY, 'dark')
		handleThemeStorageEvent(new StorageEvent('storage', { key: THEME_STORAGE_KEY }))

		expect(holding()).toBe(true)
		expect(document.documentElement.getAttribute(THEME_ATTRIBUTE)).toBe('dark')
	})

	it('does not cut a second switch short when the first one finishes its frames', async () => {
		const frames: FrameRequestCallback[] = []
		const runFrame = () => {
			for (const callback of frames.splice(0)) callback(0)
		}

		vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) =>
			frames.push(callback),
		)
		vi.stubGlobal('matchMedia', () => ({ matches: false }))

		const { writeThemePreference } = await loadStore()

		writeThemePreference('dark')
		runFrame()
		writeThemePreference('light')

		// This frame ends the first switch. The second switch still has one frame to go.
		runFrame()
		expect(holding()).toBe(true)

		runFrame()
		expect(holding()).toBe(false)
	})
})

describe('applyThemeSwitch', () => {
	it('applies the resolved mode and holds transitions off, without saving anything', async () => {
		vi.stubGlobal('requestAnimationFrame', () => 1)
		vi.stubGlobal('matchMedia', () => ({ matches: true }))

		const { applyThemeSwitch } = await loadStore()

		applyThemeSwitch('system')

		expect(document.documentElement.getAttribute(THEME_ATTRIBUTE)).toBe('dark')
		expect(document.documentElement.hasAttribute(THEME_SWITCHING_ATTRIBUTE)).toBe(true)
		expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull()
	})

	it('applies an explicit choice whatever the device says', async () => {
		vi.stubGlobal('requestAnimationFrame', () => 1)
		vi.stubGlobal('matchMedia', () => ({ matches: true }))

		const { applyThemeSwitch } = await loadStore()

		applyThemeSwitch('light')

		expect(document.documentElement.getAttribute(THEME_ATTRIBUTE)).toBe('light')
	})
})
