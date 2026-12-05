// covers: AC-11
import { expect, it } from 'vitest'
import { isShellName } from './isShellName'

it.each(['customer', 'staff', 'admin', 'auth'])('accepts %s', value => {
	expect(isShellName(value)).toBe(true)
})

it.each(['', 'Customer', 'purple', 'design', '../admin'])('refuses %j', value => {
	expect(isShellName(value)).toBe(false)
})
