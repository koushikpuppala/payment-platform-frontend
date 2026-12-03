import { describe, expect, it } from 'vitest'
import { createFormState, formReducer } from './form'

type Values = { title: string; content: string }

const start = createFormState<Values>({ title: '', content: '' })

describe('formReducer', () => {
	it('SET_FIELD changes one value and clears only that error', () => {
		const withErrors = formReducer(start, {
			type: 'SET_ERRORS',
			errors: { title: 'bad', content: 'bad' },
		})
		const next = formReducer(withErrors, { type: 'SET_FIELD', field: 'title', value: 'Hi' })

		expect(next.values).toEqual({ title: 'Hi', content: '' })
		expect(next.errors).toEqual({ content: 'bad' })
	})

	it('SUBMIT_START clears errors and marks the form as submitting; SUBMIT_END undoes that', () => {
		const submitting = formReducer(
			formReducer(start, { type: 'SET_ERRORS', errors: { title: 'bad' } }),
			{ type: 'SUBMIT_START' },
		)

		expect(submitting).toMatchObject({ submitting: true, errors: {} })
		expect(formReducer(submitting, { type: 'SUBMIT_END' }).submitting).toBe(false)
	})

	it('RESET returns a fresh state with the given values', () => {
		const dirty = formReducer(start, { type: 'SET_FIELD', field: 'title', value: 'x' })

		expect(formReducer(dirty, { type: 'RESET', values: { title: '', content: '' } })).toEqual(start)
	})
})
