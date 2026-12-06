import { expect, it } from 'vitest'
import { tokenFromReferer } from './tokenFromReferer'

it('reads the token of the page the form came from', () => {
	expect(tokenFromReferer('https://shop.test/reset-password?token=abc123')).toBe('abc123')
})

it('gives an empty string for a missing, broken or token free referer', () => {
	expect(tokenFromReferer(null)).toBe('')
	expect(tokenFromReferer(undefined)).toBe('')
	expect(tokenFromReferer('not a url')).toBe('')
	expect(tokenFromReferer('https://shop.test/reset-password')).toBe('')
})
