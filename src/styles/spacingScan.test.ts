// covers: AC-16
import { describe, expect, it } from 'vitest'
import { collectClassTokens, tokensOf } from 'test/classScan'
import type { ClassToken } from 'types/classScan'

const SPACING =
	/^(?:p|px|py|pt|pr|pb|pl|ps|pe|m|mx|my|mt|mr|mb|ml|ms|me|gap-x|gap-y|gap|space-x|space-y)-(.+)$/

// The 4px steps 0 to 64px, `px` and `auto`, plus the density variables.
const STEPS = new Set(['0', '0.5', '1', '1.5', '2', '3', '4', '6', '8', '12', '16', 'px', 'auto'])
const DENSITY_VARIABLES = /^\(--(?:pad-card|gap-section|control-h|row-h)\)$/

// Only values that look like a size are checked, so a word such as `p-fill` is not a false hit.
const LOOKS_LIKE_SIZE = /^(?:\d+(?:\.\d+)?|\[.*\]|\(.*\))$/

const spacingViolations = (tokens: ClassToken[]) =>
	tokens
		.filter(token => {
			const value = SPACING.exec(token.base)?.[1]

			if (value === undefined || !LOOKS_LIKE_SIZE.test(value)) return false

			return !STEPS.has(value) && !DENSITY_VARIABLES.test(value)
		})
		.map(token => `${token.file}: ${token.raw}`)

describe('spacing scan of the source', () => {
	it('uses only the 4px steps and the density variables for padding, margin and gap', () => {
		expect(spacingViolations(collectClassTokens())).toEqual([])
	})
})

describe('the spacing scan rules catch what they are meant to catch', () => {
	it.each([
		'p-5',
		'gap-7',
		'px-2.5',
		'md:py-9',
		'-mt-5',
		'space-y-10',
		'gap-x-14',
		'p-[13px]',
		'm-[1rem]',
		'p-(--other)',
	])('flags %s', raw => {
		expect(spacingViolations(tokensOf(raw, 'src/x.tsx'))).toHaveLength(1)
	})

	it.each([
		'p-0',
		'p-0.5',
		'px-1.5',
		'py-16',
		'gap-3',
		'mx-auto',
		'm-px',
		'-mt-2',
		'md:p-6',
		'p-(--pad-card)',
		'gap-(--gap-section)',
		'size-4',
		'h-(--control-h)',
	])('allows %s', raw => {
		expect(spacingViolations(tokensOf(raw, 'src/x.tsx'))).toEqual([])
	})
})
