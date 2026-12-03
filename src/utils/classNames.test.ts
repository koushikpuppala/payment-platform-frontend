import { expect, it } from 'vitest'
import { classNames } from './classNames'

it('joins names and skips falsy ones', () => {
	expect(classNames('a', false, 'b', null, undefined, 'c')).toBe('a b c')
})
