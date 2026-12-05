// covers: AC-6, AC-15
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { FOCUS_RING } from 'constants/styles'
import { THEME_ATTRIBUTE, THEME_STORAGE_KEY } from 'constants/theme'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'

// The store keeps the choice in module memory, so each test loads a fresh copy.
const load = async () => {
	vi.resetModules()

	const { ThemeToggle } = await import('./ThemeToggle')

	return ThemeToggle
}

const theme = () => document.documentElement.getAttribute(THEME_ATTRIBUTE)

beforeEach(() => {
	vi.stubGlobal('matchMedia', () => ({ matches: false }))
	document.documentElement.removeAttribute(THEME_ATTRIBUTE)
	localStorage.clear()
})

afterEach(() => {
	vi.unstubAllGlobals()
	localStorage.clear()
})

it('is a radio group named Colour theme with Light, Dark and System, and no hidden inputs', async () => {
	const ThemeToggle = await load()
	const { container } = render(<ThemeToggle />)

	expect(screen.getByRole('radiogroup', { name: 'Colour theme' })).toBeTruthy()
	expect(screen.getAllByRole('radio').map(radio => radio.textContent)).toEqual([
		'Light',
		'Dark',
		'System',
	])
	expect(container.querySelectorAll('input')).toHaveLength(0)
	await expectNoAxeViolations()
})

it('has no option selected on the server, even with dark stored', async () => {
	localStorage.setItem(THEME_STORAGE_KEY, 'dark')

	const ThemeToggle = await load()
	const html = renderToString(<ThemeToggle />)

	expect(html).not.toContain('aria-checked="true"')
	expect(html).toContain('aria-checked="false"')
})

it('shows the saved choice once it runs in the browser', async () => {
	localStorage.setItem(THEME_STORAGE_KEY, 'dark')

	const ThemeToggle = await load()

	render(<ThemeToggle />)

	expect(screen.getByRole('radio', { name: 'Dark' }).getAttribute('aria-checked')).toBe('true')
	expect(screen.getByRole('radio', { name: 'Light' }).getAttribute('aria-checked')).toBe('false')
})

it('selects System for a first visit', async () => {
	const ThemeToggle = await load()

	render(<ThemeToggle />)

	expect(screen.getByRole('radio', { name: 'System' }).getAttribute('aria-checked')).toBe('true')
})

it('saves a choice under the key, applies it, and removes the key for System', async () => {
	const ThemeToggle = await load()

	render(<ThemeToggle />)

	await userEvent.click(screen.getByRole('radio', { name: 'Dark' }))
	expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
	expect(theme()).toBe('dark')

	await userEvent.click(screen.getByRole('radio', { name: 'Light' }))
	expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
	expect(theme()).toBe('light')

	await userEvent.click(screen.getByRole('radio', { name: 'System' }))
	expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull()
	expect(theme()).toBe('light')
})

it('moves with the arrow keys, and an arrow key selects and applies, as a native radio does', async () => {
	const ThemeToggle = await load()

	render(<ThemeToggle />)

	// System is selected, so Tab lands on it. ArrowLeft goes to Dark, ArrowLeft again to Light.
	await userEvent.tab()
	expect(document.activeElement?.textContent).toBe('System')

	await userEvent.keyboard('{ArrowLeft}')
	expect(document.activeElement?.textContent).toBe('Dark')
	expect(theme()).toBe('dark')
	expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')

	await userEvent.keyboard('{ArrowLeft}')
	expect(theme()).toBe('light')

	await userEvent.keyboard('{ArrowRight}{ArrowRight}')
	expect(document.activeElement?.textContent).toBe('System')
	expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull()
})

it('keeps two toggles on one page in agreement', async () => {
	const ThemeToggle = await load()

	render(
		<>
			<div data-testid='first'>
				<ThemeToggle />
			</div>
			<div data-testid='second'>
				<ThemeToggle />
			</div>
		</>,
	)

	const radios = screen.getAllByRole('radio', { name: 'Dark' })

	await userEvent.click(radios[0])

	for (const radio of screen.getAllByRole('radio', { name: 'Dark' })) {
		expect(radio.getAttribute('aria-checked')).toBe('true')
	}
})

it('still works for the session when localStorage throws', async () => {
	vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
		throw new Error('quota')
	})

	const ThemeToggle = await load()

	render(<ThemeToggle />)
	await userEvent.click(screen.getByRole('radio', { name: 'Dark' }))

	expect(theme()).toBe('dark')
	expect(screen.getByRole('radio', { name: 'Dark' }).getAttribute('aria-checked')).toBe('true')
})

it('has square, icon only options with the name for screen readers, and the focus ring contract', async () => {
	const ThemeToggle = await load()

	render(<ThemeToggle />)

	for (const radio of screen.getAllByRole('radio')) {
		const classes = radio.className.split(' ')

		expect(classes).toContain('size-(--control-h)')
		expect(radio.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
		expect(radio.querySelector('.sr-only')?.textContent).toBe(radio.textContent)

		for (const name of FOCUS_RING.split(' ')) expect(classes).toContain(name)
	}
})
