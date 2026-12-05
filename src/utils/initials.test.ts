// covers: AC-8
import { expect, it } from 'vitest'
import { initials } from './initials'

it.each([
	['Asha Rao', 'AR'],
	['asha', 'A'],
	['  Asha   Kumari  Rao ', 'AK'],
	['', '?'],
	['   ', '?'],
])('turns %j into %j', (name, expected) => {
	expect(initials(name)).toBe(expected)
})

it('keeps a whole emoji or other character outside the basic plane, not half of it', () => {
	expect(initials('😀 Bob')).toBe('😀B')
	expect(initials('𝒜sha Rao')).toBe('𝒜R')
})

it('upper cases accented letters and works with one letter names', () => {
	expect(initials('élan vital')).toBe('ÉV')
	expect(initials('x')).toBe('X')
})

it('keeps a flag, a joined emoji and a letter with a combining mark whole', () => {
	expect(initials('🇮🇳 India')).toBe('🇮🇳I')
	expect(initials('👨‍👩‍👧 Family')).toBe('👨‍👩‍👧F')
	expect(initials('e\u0301cole normale')).toBe('E\u0301N')
})
