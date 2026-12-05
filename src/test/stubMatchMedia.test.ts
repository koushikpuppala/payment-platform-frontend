// covers: AC-5
import { afterEach, expect, it, vi } from 'vitest'
import { stubMatchMedia } from './stubMatchMedia'

afterEach(() => {
	vi.unstubAllGlobals()
})

it('answers every query with the value it was given, and has all four listener methods', () => {
	stubMatchMedia(true)

	const media = window.matchMedia('(anything)')

	expect(media.matches).toBe(true)
	expect(() => {
		media.addEventListener('change', () => {})
		media.removeEventListener('change', () => {})
		media.addListener(() => {})
		media.removeListener(() => {})
	}).not.toThrow()
})

it('says no match unless told otherwise', () => {
	stubMatchMedia()

	expect(window.matchMedia('(prefers-color-scheme: dark)').matches).toBe(false)
})
