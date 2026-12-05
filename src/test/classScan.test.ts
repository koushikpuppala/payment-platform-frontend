// covers: AC-2, AC-6, AC-16
import { describe, expect, it } from 'vitest'
import {
	collectClassTokens,
	collectInterpolatedFragments,
	collectStrings,
	splitToken,
	tokensOf,
} from './classScan'

describe('splitToken', () => {
	it.each([
		['p-5', [], 'p-5'],
		['md:p-5', ['md'], 'p-5'],
		['md:data-closed:p-5', ['md', 'data-closed'], 'p-5'],
		['-mt-2', [], 'mt-2'],
		['md:-mt-2', ['md'], 'mt-2'],
		['data-[state=open]:p-5', ['data-[state=open]'], 'p-5'],
		['[&:hover]:p-5', ['[&:hover]'], 'p-5'],
		['bg-[color:var(--x)]', [], 'bg-[color:var(--x)]'],
		['p-(--pad-card)', [], 'p-(--pad-card)'],
		['dark:bg-card', ['dark'], 'bg-card'],
	])('splits %s into its variants and its base', (raw, variants, base) => {
		expect(splitToken(raw)).toMatchObject({ raw, variants, base })
	})
})

describe('collectStrings', () => {
	it('reads string literals, template pieces and JSX attribute strings', () => {
		const dollar = String.fromCharCode(36)
		const source = [
			"const a = 'p-5'",
			`const b = \`m-2 ${dollar}{x} gap-3\``,
			"const c = <div className='flex p-1' />",
		].join('\n')

		expect(collectStrings(source)).toEqual(
			expect.arrayContaining(['p-5', 'm-2 ', ' gap-3', 'flex p-1']),
		)
	})

	it('leaves comments out, so a class named in a comment is not a violation', () => {
		const source =
			"// bg-red-600 in a line comment\n/* dark:p-5 in a block comment */\nconst a = 'ok'"

		expect(collectStrings(source)).toEqual(['ok'])
	})

	it('survives an apostrophe in a comment and a regular expression', () => {
		const source = "// don't break\nconst a = /p-5/\nconst b = 'fine'"

		expect(collectStrings(source)).toEqual(['fine'])
	})
})

describe('tokensOf', () => {
	it('splits on any whitespace, drops empty pieces and records the file', () => {
		const tokens = tokensOf('  p-5\n\tmd:m-2   gap-3 ', 'src/x.tsx')

		expect(tokens.map(token => token.raw)).toEqual(['p-5', 'md:m-2', 'gap-3'])
		expect(tokens.every(token => token.file === 'src/x.tsx')).toBe(true)
	})

	it('gives nothing for an empty string', () => {
		expect(tokensOf('')).toEqual([])
	})
})

describe('collectClassTokens', () => {
	const tokens = collectClassTokens()

	it('reads the app source, so a scan over it is not empty', () => {
		expect(tokens.some(token => token.file === 'src/components/ui/Button.tsx')).toBe(true)
		expect(tokens.length).toBeGreaterThan(500)
	})

	it('leaves out tests and the generated API types', () => {
		expect(tokens.some(token => /\.test\./.test(token.file))).toBe(false)
		expect(tokens.some(token => token.file.endsWith('openapi.generated.ts'))).toBe(false)
	})

	it('finds no class name built by interpolation in the app', () => {
		expect(collectInterpolatedFragments()).toEqual([])
	})
})
