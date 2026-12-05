// covers: AC-1, AC-2, AC-3, AC-9, AC-15
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { THEME_COLOR } from 'constants/theme'
import {
	blocks,
	DARK_SELECTOR,
	dark,
	darkBlocks,
	LIGHT_SELECTOR,
	light,
	lightBlocks,
} from 'test/cssTokens'

const designMd = readFileSync(join(process.cwd(), 'design.md'), 'utf8')

// design.md colour table: the one whose header row is exactly | Token | Role | Light | Dark |
const HEADER = '| Token | Role | Light | Dark |'

const parseDesignTable = () => {
	const lines = designMd.split('\n')
	const headers = lines.filter(line => line.trim() === HEADER)
	const rows = new Map<string, { light: string; dark: string }>()
	const first = lines.findIndex(line => line.trim() === HEADER)

	for (const line of lines.slice(first + 2)) {
		if (!line.trim().startsWith('|')) break

		const cells = line.split('|').map(cell => cell.trim())
		const name = cells[1].replace(/`/g, '')

		rows.set(name, {
			light: cells[3].replace(/`/g, '').toUpperCase(),
			dark: cells[4].replace(/`/g, '').toUpperCase(),
		})
	}

	return { headers: headers.length, rows }
}

const design = parseDesignTable()

describe('colour tokens, design.md against globals.css', () => {
	it('has the design.md colour table once, and both mode blocks once', () => {
		expect(design.headers).toBe(1)
		expect(lightBlocks).toHaveLength(1)
		expect(darkBlocks).toHaveLength(1)
	})

	it('keeps the dark block after the light block', () => {
		const order = blocks.map(block => block.selector)

		expect(order.indexOf(DARK_SELECTOR)).toBeGreaterThan(order.indexOf(LIGHT_SELECTOR))
	})

	it('defines the same token names in both blocks', () => {
		expect([...dark.keys()].sort()).toEqual([...light.keys()].sort())
	})

	it('matches design.md in the light mode, token for token', () => {
		expect([...light.keys()].sort()).toEqual([...design.rows.keys()].sort())

		for (const [name, value] of light) expect(design.rows.get(name)?.light, name).toBe(value)
	})

	it('matches design.md in the dark mode, token for token', () => {
		expect([...dark.keys()].sort()).toEqual([...design.rows.keys()].sort())

		for (const [name, value] of dark) expect(design.rows.get(name)?.dark, name).toBe(value)
	})

	it('maps every token in @theme inline so a utility reads var(--token) where it is used', () => {
		const inline = blocks.find(block => block.selector === '@themeinline')

		expect(inline).toBeDefined()

		for (const name of light.keys()) {
			expect(inline?.body, name).toContain(`--color-${name}: var(--${name});`)
		}
	})

	it('clears the default palette before the tokens are mapped', () => {
		const order = blocks.map(block => block.selector)
		const plain = blocks.find(block => block.selector === '@theme')

		expect(plain?.body).toContain('--color-*: initial;')
		expect(order.indexOf('@theme')).toBeLessThan(order.indexOf('@themeinline'))
	})

	it('has one overlay shadow in each mode', () => {
		expect(lightBlocks[0]?.body).toMatch(/--shadow-overlay\s*:/)
		expect(darkBlocks[0]?.body).toMatch(/--shadow-overlay\s*:/)
	})

	it('keeps the background of the browser bar equal to the background token of each mode', () => {
		expect(THEME_COLOR.light.toUpperCase()).toBe(light.get('background'))
		expect(THEME_COLOR.dark.toUpperCase()).toBe(dark.get('background'))
	})
})

describe('density', () => {
	const comfortable = blocks.find(block => block.selector === ":root,[data-density='comfortable']")
	const compact = blocks.find(block => block.selector === "[data-density='compact']")

	it('carries the comfortable values on :root and the compact values on the compact shell', () => {
		for (const [name, value] of [
			['control-h', '44px'],
			['row-h', '56px'],
			['text-body', '16px'],
			['pad-card', '24px'],
			['gap-section', '32px'],
		]) {
			expect(comfortable?.body, name).toMatch(new RegExp(`--${name}:\\s*${value}`))
		}

		for (const [name, value] of [
			['control-h', '36px'],
			['row-h', '40px'],
			['text-body', '14px'],
			['pad-card', '16px'],
			['gap-section', '24px'],
		]) {
			expect(compact?.body, name).toMatch(new RegExp(`--${name}:\\s*${value}`))
		}
	})
})

// WCAG 2.2 contrast ratio from two #RRGGBB values.
const luminance = (hex: string) => {
	const [red, green, blue] = [1, 3, 5].map(offset => {
		const channel = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255

		return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
	})

	return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

const contrast = (foreground: string, background: string) => {
	const [lighter, darker] = [luminance(foreground), luminance(background)].sort((a, b) => b - a)

	return (lighter + 0.05) / (darker + 0.05)
}

type Pair = { foreground: string; background: string; minimum: number }

const pairs = (foreground: string, backgrounds: string[], minimum: number): Pair[] =>
	backgrounds.map(background => ({ foreground, background, minimum }))

const CONTRAST_PAIRS: Pair[] = [
	...pairs('foreground', ['background', 'card', 'muted', 'overlay'], 4.5),
	...pairs('muted-foreground', ['background', 'card', 'muted', 'overlay'], 4.5),
	...pairs('danger', ['background', 'card', 'overlay'], 4.5),
	...pairs('primary-foreground', ['primary'], 4.5),
	...pairs('danger-foreground', ['danger'], 4.5),
	...pairs('card-foreground', ['card'], 4.5),
	...pairs('primary-ink', ['background', 'card'], 4.5),
	...pairs('accent-foreground', ['accent'], 4.5),
	...pairs('success', ['success-soft'], 4.5),
	...pairs('warning', ['warning-soft'], 4.5),
	...pairs('danger', ['danger-soft'], 4.5),
	...pairs('info', ['info-soft'], 4.5),
	...pairs('input', ['background', 'card', 'muted', 'overlay'], 3),
	...pairs('ring', ['background', 'card', 'overlay'], 3),
	...pairs('primary', ['background'], 3),
]

describe.each([
	['light', light],
	['dark', dark],
] as const)('contrast in the %s mode', (_mode, tokens) => {
	it.each(CONTRAST_PAIRS)(
		'$foreground on $background reaches $minimum',
		({ foreground, background, minimum }) => {
			const fore = tokens.get(foreground)
			const back = tokens.get(background)

			expect(fore, foreground).toBeDefined()
			expect(back, background).toBeDefined()
			expect(contrast(fore as string, back as string)).toBeGreaterThanOrEqual(minimum)
		},
	)
})

it('fails the contrast check for a weak pair, so the check can catch a bad value', () => {
	expect(contrast('#777777', '#888888')).toBeLessThan(4.5)
	expect(contrast('#000000', '#FFFFFF')).toBeCloseTo(21, 0)
})
