// covers: AC-15
import { render } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { THEME_ATTRIBUTE, THEME_STORAGE_KEY } from 'constants/theme'

type Listener = () => void

// A matchMedia stub we can drive: `setSystem` changes the answer and tells the listeners.
const stubSystem = (initial: boolean, kind: 'modern' | 'legacy' = 'modern') => {
	let matches = initial
	const listeners = new Set<Listener>()
	const media = {
		get matches() {
			return matches
		},
		addEventListener: (_type: string, listener: Listener) => listeners.add(listener),
		removeEventListener: (_type: string, listener: Listener) => listeners.delete(listener),
		addListener: (listener: Listener) => listeners.add(listener),
		removeListener: (listener: Listener) => listeners.delete(listener),
	}

	vi.stubGlobal('matchMedia', () =>
		kind === 'modern'
			? media
			: { ...media, addEventListener: undefined, removeEventListener: undefined },
	)

	return {
		listeners,
		setSystem: (next: boolean) => {
			matches = next
			for (const listener of listeners) listener()
		},
	}
}

const load = async () => {
	vi.resetModules()

	const { ThemeSync } = await import('./ThemeSync')
	const store = await import('lib/theme')

	return { ThemeSync, ...store }
}

const theme = () => document.documentElement.getAttribute(THEME_ATTRIBUTE)

beforeEach(() => {
	document.documentElement.removeAttribute(THEME_ATTRIBUTE)
	// A switch started by an earlier test can still be holding transitions off.
	document.documentElement.removeAttribute('data-theme-switching')
	localStorage.clear()
})

afterEach(() => {
	vi.unstubAllGlobals()
	localStorage.clear()
})

it('renders nothing', async () => {
	stubSystem(false)

	const { ThemeSync } = await load()
	const { container } = render(<ThemeSync />)

	expect(container.innerHTML).toBe('')
})

it('re-applies the saved choice once the page is live', async () => {
	stubSystem(false)
	localStorage.setItem(THEME_STORAGE_KEY, 'dark')

	const { ThemeSync } = await load()

	render(<ThemeSync />)

	expect(theme()).toBe('dark')
})

it('follows the device setting while the choice is system', async () => {
	const system = stubSystem(false)
	const { ThemeSync } = await load()

	render(<ThemeSync />)
	expect(theme()).toBe('light')

	system.setSystem(true)
	expect(theme()).toBe('dark')

	system.setSystem(false)
	expect(theme()).toBe('light')
})

it('ignores the device setting once the person has chosen', async () => {
	const system = stubSystem(false)
	localStorage.setItem(THEME_STORAGE_KEY, 'light')

	const { ThemeSync } = await load()

	render(<ThemeSync />)
	system.setSystem(true)

	expect(theme()).toBe('light')
})

it('follows a change made in another tab', async () => {
	stubSystem(false)

	const { ThemeSync } = await load()

	render(<ThemeSync />)
	expect(theme()).toBe('light')

	localStorage.setItem(THEME_STORAGE_KEY, 'dark')
	window.dispatchEvent(new StorageEvent('storage', { key: THEME_STORAGE_KEY }))

	expect(theme()).toBe('dark')
})

it('falls back to addListener on a browser without addEventListener on matchMedia', async () => {
	const system = stubSystem(false, 'legacy')
	const { ThemeSync } = await load()

	const { unmount } = render(<ThemeSync />)

	expect(system.listeners.size).toBe(1)
	system.setSystem(true)
	expect(theme()).toBe('dark')

	unmount()
	expect(system.listeners.size).toBe(0)
})

it('stops listening when it unmounts', async () => {
	const system = stubSystem(false)
	const { ThemeSync } = await load()

	const { unmount } = render(<ThemeSync />)

	expect(system.listeners.size).toBe(1)
	unmount()
	expect(system.listeners.size).toBe(0)
})

it('does not throw when matchMedia is missing', async () => {
	vi.stubGlobal('matchMedia', undefined)

	const { ThemeSync } = await load()

	expect(() => render(<ThemeSync />)).not.toThrow()
	expect(theme()).toBe('light')
})

it('holds transitions off while it follows a change of the device setting', async () => {
	vi.stubGlobal('requestAnimationFrame', () => 1)

	const system = stubSystem(false)
	const { ThemeSync } = await load()

	render(<ThemeSync />)
	expect(document.documentElement.hasAttribute('data-theme-switching')).toBe(false)

	system.setSystem(true)

	expect(document.documentElement.hasAttribute('data-theme-switching')).toBe(true)
	expect(theme()).toBe('dark')
})
