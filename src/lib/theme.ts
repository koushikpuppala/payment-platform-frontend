import {
	DARK_MEDIA_QUERY,
	THEME_ATTRIBUTE,
	THEME_PREFERENCES,
	THEME_STORAGE_KEY,
	THEME_SWITCHING_ATTRIBUTE,
} from 'constants/theme'
import type { ResolvedTheme, ThemeListener, ThemePreference } from 'types/theme'

// The current preference, read from storage once. Writes update it first, so a throwing
// `localStorage` still leaves every toggle and the page in agreement.
let current: ThemePreference | null = null
const listeners = new Set<ThemeListener>()

export const isThemePreference = (value: string): value is ThemePreference =>
	(THEME_PREFERENCES as readonly string[]).includes(value)

/** No key, or a value that is not `light` or `dark`, means `system`. */
export const readThemePreference = (): ThemePreference => {
	try {
		const stored = window.localStorage.getItem(THEME_STORAGE_KEY)

		return stored === 'light' || stored === 'dark' ? stored : 'system'
	} catch {
		// Storage can be blocked or missing. Treat it as nothing stored.
		return 'system'
	}
}

/** `system` becomes light or dark from the device setting. Light when `matchMedia` is missing or throws. */
export const resolveTheme = (preference: ThemePreference): ResolvedTheme => {
	if (preference !== 'system') return preference

	try {
		return window.matchMedia(DARK_MEDIA_QUERY).matches ? 'dark' : 'light'
	} catch {
		return 'light'
	}
}

export const applyTheme = (preference: ThemePreference) => {
	document.documentElement.setAttribute(THEME_ATTRIBUTE, resolveTheme(preference))
}

const notify = () => {
	for (const listener of listeners) listener()
}

/** For `useSyncExternalStore`. */
export const subscribeTheme = (listener: ThemeListener) => {
	listeners.add(listener)

	return () => {
		listeners.delete(listener)
	}
}

export const getThemeSnapshot = (): ThemePreference => {
	current ??= readThemePreference()

	return current
}

/** The server cannot know the choice, so nothing is selected until the page has hydrated. */
export const getServerThemeSnapshot = (): ThemePreference | null => null

// Counts the switches, so an older switch finishing its frames cannot end a newer one early.
let latestSwitch = 0

// A switch must be instant: turn transitions off for two frames while the colours change.
const holdTransitions = () => {
	const root = document.documentElement
	const mine = ++latestSwitch
	const release = () => {
		if (mine === latestSwitch) root.removeAttribute(THEME_SWITCHING_ATTRIBUTE)
	}

	root.setAttribute(THEME_SWITCHING_ATTRIBUTE, '')

	if (typeof requestAnimationFrame !== 'function') {
		release()

		return
	}

	requestAnimationFrame(() => {
		requestAnimationFrame(release)
	})
}

/**
 * Applies a change of the colours with no animation. Every change that happens while the page is
 * open goes through here: the person's own choice, another tab's, and the device setting's.
 */
export const applyThemeSwitch = (preference: ThemePreference) => {
	holdTransitions()
	applyTheme(preference)
}

/** Applies the choice, tells every listener, and only then tries to save it (`system` removes the key). */
export const writeThemePreference = (preference: ThemePreference) => {
	current = preference
	applyThemeSwitch(preference)
	notify()

	try {
		if (preference === 'system') window.localStorage.removeItem(THEME_STORAGE_KEY)
		else window.localStorage.setItem(THEME_STORAGE_KEY, preference)
	} catch {
		// The choice still applies for this session.
	}
}

/** Another tab changed the choice, or storage was cleared (`key` is null). */
export const handleThemeStorageEvent = (event: StorageEvent) => {
	if (event.key !== null && event.key !== THEME_STORAGE_KEY) return

	current = readThemePreference()
	applyThemeSwitch(current)
	notify()
}
