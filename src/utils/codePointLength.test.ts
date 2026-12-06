// covers: spec 0005 AC-1 (password length counts code points, the same way as the backend)
import { expect, it } from 'vitest'
import { codePointLength } from './codePointLength'

it('counts what a person sees, not UTF-16 units or bytes', () => {
	expect(codePointLength('abc')).toBe(3)
	expect(codePointLength('😀')).toBe(1)
	expect(codePointLength('😀'.repeat(12))).toBe(12)
	expect(codePointLength('é')).toBe(1)
	expect(codePointLength('')).toBe(0)
})
