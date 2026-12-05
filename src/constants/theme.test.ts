// covers: AC-15
import { describe, expect, it } from 'vitest'
import {
	DARK_MEDIA_QUERY,
	THEME_ATTRIBUTE,
	THEME_COLOR,
	THEME_PREFERENCES,
	THEME_STORAGE_KEY,
	THEME_SWITCHING_ATTRIBUTE,
	themeInitScript,
} from './theme'

describe('the theme constants', () => {
	it('name the storage key, the two attributes and the media query the rest of the code uses', () => {
		expect(THEME_STORAGE_KEY).toBe('theme')
		expect(THEME_ATTRIBUTE).toBe('data-theme')
		expect(THEME_SWITCHING_ATTRIBUTE).toBe('data-theme-switching')
		expect(DARK_MEDIA_QUERY).toBe('(prefers-color-scheme: dark)')
	})

	it('offer light, dark and system, in the order of the switch', () => {
		expect([...THEME_PREFERENCES]).toEqual(['light', 'dark', 'system'])
	})

	it('give the browser bar a hex colour for each resolved mode', () => {
		expect(THEME_COLOR.light).toMatch(/^#[0-9A-F]{6}$/i)
		expect(THEME_COLOR.dark).toMatch(/^#[0-9A-F]{6}$/i)
		expect(THEME_COLOR.light).not.toBe(THEME_COLOR.dark)
	})
})

describe('the head script', () => {
	it('is one self running function built from the constants, with nothing left to fill in', () => {
		expect(themeInitScript.startsWith('(function(){')).toBe(true)
		expect(themeInitScript.endsWith('})()')).toBe(true)
		expect(themeInitScript).toContain(`localStorage.getItem('${THEME_STORAGE_KEY}')`)
		expect(themeInitScript).toContain(`setAttribute('${THEME_ATTRIBUTE}'`)
		expect(themeInitScript).toContain(DARK_MEDIA_QUERY)
		expect(themeInitScript).not.toContain('${')
	})

	it('cannot close its own script tag or open a comment, so inlining it is safe', () => {
		expect(themeInitScript).not.toMatch(/<\/|<!--|-->/)
	})

	it('is a valid function body that does not throw on its own', () => {
		expect(() => new Function(themeInitScript)).not.toThrow()
	})

	it('never writes the stored value into the page: it only compares it with light and dark', () => {
		// The attribute is set from `t`, which is only ever 'light' or 'dark'.
		expect(themeInitScript).toMatch(/if\(s==='light'\|\|s==='dark'\)\{t=s\}/)
		expect(themeInitScript).not.toMatch(/innerHTML|document\.write|eval\(/)
	})
})
