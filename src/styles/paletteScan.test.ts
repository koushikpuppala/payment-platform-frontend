// covers: AC-2, AC-16
import { describe, expect, it } from 'vitest'
import { collectClassTokens, collectInterpolatedFragments, tokensOf } from 'test/classScan'
import type { ClassToken } from 'types/classScan'

// A Tailwind palette colour (`bg-red-600`), or white and black (`text-white`).
const PALETTE =
	/^(?:bg|text|border|border-[xytblrse]|ring|ring-offset|outline|fill|stroke|from|to|via|divide|decoration|accent|caret|shadow|placeholder)-(?:(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}|white|black)(?:\/\d+)?$/
// A hex value in a class or style string: six or eight digits anywhere, three or four digits inside
// brackets, or a whole token that is a short hex (`'#fff'`, as in a style string).
const HEX = /#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?\b|\[#[0-9a-fA-F]{3,4}\]|^#[0-9a-fA-F]{3,4}$/
// A colour written as a function: `rgb(0 0 0)`, `hsl(...)`, `oklch(...)`, alone or inside a class.
const COLOUR_FUNCTION = /(?:^|[[(_,:])(?:rgba?|hsla?|oklch|oklab|lab|lch)\(/i
// Gradients, blur and glow: depth comes from surfaces, not effects.
const EFFECT = /^(?:bg-linear-|bg-radial-|bg-conic-|blur|backdrop-blur|drop-shadow)/
const ROUND_ALLOWED = /\/(?:Switch|Avatar|Spinner)\.tsx$/

// The two THEME_COLOR values live here on purpose.
const HEX_ALLOWED_FILE = 'src/constants/theme.ts'

const paletteViolations = (tokens: ClassToken[]) =>
	tokens
		.filter(
			token =>
				PALETTE.test(token.base) ||
				((HEX.test(token.raw) || COLOUR_FUNCTION.test(token.raw)) &&
					token.file !== HEX_ALLOWED_FILE) ||
				token.variants.includes('dark'),
		)
		.map(token => `${token.file}: ${token.raw}`)

const effectViolations = (tokens: ClassToken[]) =>
	tokens
		.filter(
			token =>
				EFFECT.test(token.base) ||
				(token.base === 'rounded-full' && !ROUND_ALLOWED.test(token.file)),
		)
		.map(token => `${token.file}: ${token.raw}`)

describe('palette scan of the source', () => {
	const tokens = collectClassTokens()

	it('reads real tokens, so an empty scan cannot pass by accident', () => {
		expect(tokens.length).toBeGreaterThan(50)
	})

	it('finds no palette colour, no hex value and no dark: variant in a component', () => {
		expect(paletteViolations(tokens)).toEqual([])
	})

	it('finds no gradient, blur, glow or stray rounded-full', () => {
		expect(effectViolations(tokens)).toEqual([])
	})

	it('finds no class name built by interpolation', () => {
		expect(collectInterpolatedFragments()).toEqual([])
	})
})

describe('the palette scan rules catch what they are meant to catch', () => {
	it.each([
		'bg-red-600',
		'text-white',
		'border-black/50',
		'md:bg-slate-100',
		'dark:bg-card',
		'md:dark:text-foreground',
		'bg-[#ff0000]',
		'bg-[#fff]',
		'text-[#112233]',
		'#fff',
		'#FFFF',
		'rgb(0',
		'rgba(0,0,0,0.5)',
		'hsl(0',
		'oklch(0.5',
		'bg-[rgb(0_0_0)]',
	])('flags %s', raw => {
		expect(paletteViolations(tokensOf(raw, 'src/x.tsx'))).toHaveLength(1)
	})

	it.each([
		'bg-card',
		'text-muted-foreground',
		'border-input',
		'ring-offset-background',
		'bg-primary/90',
		'data-closed:opacity-0',
		'#main',
		'#',
		'#section-1',
	])('allows %s', raw => {
		expect(paletteViolations(tokensOf(raw, 'src/x.tsx'))).toEqual([])
	})

	it('allows a hex value in the theme constants file only', () => {
		expect(paletteViolations(tokensOf('#F8F9FC', 'src/constants/theme.ts'))).toEqual([])
		expect(paletteViolations(tokensOf('#F8F9FC', 'src/lib/x.ts'))).toHaveLength(1)
	})

	it.each([
		'bg-linear-to-r',
		'bg-radial-[at_top]',
		'blur-sm',
		'backdrop-blur-md',
		'drop-shadow-lg',
	])('flags the effect %s', raw => {
		expect(effectViolations(tokensOf(raw, 'src/x.tsx'))).toHaveLength(1)
	})

	it('allows rounded-full for the Switch, avatars and the spinner only', () => {
		expect(effectViolations(tokensOf('rounded-full', 'src/components/ui/Switch.tsx'))).toEqual([])
		expect(effectViolations(tokensOf('rounded-full', 'src/components/ui/Spinner.tsx'))).toEqual([])
		expect(effectViolations(tokensOf('rounded-full', 'src/components/ui/Badge.tsx'))).toHaveLength(
			1,
		)
	})
})
