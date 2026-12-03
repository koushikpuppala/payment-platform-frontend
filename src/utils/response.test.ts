import { expect, it } from 'vitest'
import { errorResponse, successResponse } from './response'

it('builds a success response', () => {
	expect(successResponse({ id: 1 }, 'Done.')).toEqual({ message: 'Done.', result: { id: 1 } })
	expect(successResponse()).toEqual({ message: 'Operation successful.' })
})

it('builds an error response', () => {
	expect(errorResponse('Nope.')).toEqual({ message: 'Nope.', error: true })
})
