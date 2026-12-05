'use client'

import { useLayoutEffect } from 'react'
import { DARK_MEDIA_QUERY } from 'constants/theme'
import { applyTheme, applyThemeSwitch, getThemeSnapshot, handleThemeStorageEvent } from 'lib/theme'

/**
 * Renders nothing. Keeps `data-theme` in step with the saved choice: it re-applies it once the
 * page is live (React Strict Mode in development clears attributes the head script set), follows
 * the device setting while the choice is `system`, and follows other tabs.
 */
export const ThemeSync = () => {
	useLayoutEffect(() => {
		const sync = () => applyTheme(getThemeSnapshot())
		const onSystemChange = () => {
			if (getThemeSnapshot() === 'system') applyThemeSwitch('system')
		}

		sync()

		let media: MediaQueryList | undefined

		try {
			media = window.matchMedia(DARK_MEDIA_QUERY)
		} catch {
			// No matchMedia: the device setting cannot be followed, the saved choice still works.
		}

		// Older browsers only have `addListener`.
		if (media?.addEventListener) media.addEventListener('change', onSystemChange)
		else media?.addListener?.(onSystemChange)

		window.addEventListener('storage', handleThemeStorageEvent)

		return () => {
			if (media?.removeEventListener) media.removeEventListener('change', onSystemChange)
			else media?.removeListener?.(onSystemChange)

			window.removeEventListener('storage', handleThemeStorageEvent)
		}
	}, [])

	return null
}
