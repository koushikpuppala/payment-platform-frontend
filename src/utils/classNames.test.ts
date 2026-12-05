// covers: AC-12
import { expect, it } from 'vitest'
import { classNames } from './classNames'

it('joins names and skips falsy ones', () => {
	expect(classNames('a', false, 'b', null, undefined, 'c')).toBe('a b c')
})

it('lets a later class win over an earlier conflicting one', () => {
	expect(classNames('px-2 text-sm', 'px-4')).toBe('text-sm px-4')
})

it('accepts arrays and objects like clsx', () => {
	expect(classNames(['a', { b: true, c: false }])).toBe('a b')
})
