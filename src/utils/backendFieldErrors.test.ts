// covers: spec 0005 AC-20 (inline messages from VALIDATION_FAILED)
import { expect, it } from 'vitest'
import { backendFieldErrors } from './backendFieldErrors'

it('puts each message under the field it names, first message winning', () => {
	expect(
		backendFieldErrors([
			{ field: 'email', message: 'email must be an email' },
			{ field: 'email', message: 'second message' },
			{ field: 'password', message: 'too short' },
		]),
	).toEqual({ email: 'email must be an email', password: 'too short' })
})

it('drops a field the form does not have', () => {
	expect(backendFieldErrors([{ field: 'role', message: 'not allowed' }])).toBeUndefined()
})

it('is undefined when there is nothing to show', () => {
	expect(backendFieldErrors(undefined)).toBeUndefined()
	expect(backendFieldErrors([])).toBeUndefined()
})
