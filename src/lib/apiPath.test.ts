import { describe, expect, it } from 'vitest'
import { pathId } from './apiPath'

describe('pathId', () => {
	it('lets ordinary ids through', () => {
		expect(pathId('00000000-0000-4000-8000-000000000000')).toBe(
			'00000000-0000-4000-8000-000000000000',
		)
	})

	it.each(['../users', 'a/b', 'a.b', '%2e%2e', ''])('refuses %j', id => {
		expect(() => pathId(id)).toThrow('Invalid record id.')
	})
})
