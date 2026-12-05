// covers: AC-6, AC-16
import { describe, expect, it } from 'vitest'
import { collectClassTokens, tokensOf } from 'test/classScan'
import type { ClassToken } from 'types/classScan'

const MOTION = /^(?:transition|duration-|ease-|animate-)/
const DELAY = /^delay-/
const EXEMPT = /^(?:transition-none|animate-none)$/

const motionViolations = (tokens: ClassToken[]) =>
	tokens
		.filter(token => {
			const { base, variants } = token

			if (DELAY.test(base)) return true
			if (base === 'transition-all') return true
			if (/^duration-/.test(base) && !/^duration-(?:150|200)$/.test(base)) return true
			if (/^ease-/.test(base) && base !== 'ease-out') return true

			// Anything that moves must sit behind motion-safe:, so reduced motion turns it off.
			return MOTION.test(base) && !EXEMPT.test(base) && !variants.includes('motion-safe')
		})
		.map(token => `${token.file}: ${token.raw}`)

describe('motion scan of the source', () => {
	it('finds only 150ms and 200ms, ease-out, behind motion-safe:', () => {
		expect(motionViolations(collectClassTokens())).toEqual([])
	})
})

describe('the motion scan rules catch what they are meant to catch', () => {
	it.each([
		'transition',
		'transition-colors',
		'duration-200',
		'ease-out',
		'animate-spin',
		'motion-safe:transition-all',
		'motion-safe:duration-300',
		'motion-safe:duration-75',
		'motion-safe:ease-in',
		'motion-safe:ease-in-out',
		'motion-safe:delay-100',
	])('flags %s', raw => {
		expect(motionViolations(tokensOf(raw, 'src/x.tsx'))).toHaveLength(1)
	})

	it.each([
		'motion-safe:transition-colors',
		'motion-safe:transition-opacity',
		'motion-safe:duration-150',
		'motion-safe:duration-200',
		'motion-safe:ease-out',
		'motion-safe:animate-spin',
		'motion-safe:data-closed:duration-200',
		'transition-none',
		'animate-none',
		'data-closed:opacity-0',
	])('allows %s', raw => {
		expect(motionViolations(tokensOf(raw, 'src/x.tsx'))).toEqual([])
	})
})
