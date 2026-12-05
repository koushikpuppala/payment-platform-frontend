import type { ResolvedTheme, ThemePreference } from 'types/theme'

/** `system` is stored as no key at all. */
export const THEME_STORAGE_KEY = 'theme'

export const THEME_ATTRIBUTE = 'data-theme'

/** Set on `<html>` for two animation frames after a switch. CSS turns transitions off while it is there. */
export const THEME_SWITCHING_ATTRIBUTE = 'data-theme-switching'

export const DARK_MEDIA_QUERY = '(prefers-color-scheme: dark)'

export const THEME_PREFERENCES: readonly ThemePreference[] = ['light', 'dark', 'system']

/** The `background` token of each mode, for the browser's own bar. A test keeps them equal to the tokens. */
export const THEME_COLOR: Record<ResolvedTheme, string> = {
	light: '#F8F9FC',
	dark: '#0B1020',
}

/**
 * The script the root layout puts in `<head>`. It runs while the browser parses the page, before
 * the first paint, so the page never shows the wrong colours. Plain string, built only from the
 * constants above, never from user input. `lib/theme.ts` must give the same answer: one test
 * table runs both. An unreadable store counts as nothing stored (so the system setting decides);
 * an unreadable `matchMedia` means light.
 */
export const themeInitScript = `(function(){var d=document.documentElement,s=null,t='light';try{s=localStorage.getItem('${THEME_STORAGE_KEY}')}catch(e){}if(s==='light'||s==='dark'){t=s}else{try{if(window.matchMedia('${DARK_MEDIA_QUERY}').matches){t='dark'}}catch(e){}}d.setAttribute('${THEME_ATTRIBUTE}',t)})()`
