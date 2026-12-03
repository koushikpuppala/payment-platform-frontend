import type { FormAction, FormErrors, FormState } from 'types/form'

export const createFormState = <T>(values: T): FormState<T> => ({
	values,
	errors: {},
	submitting: false,
})

// A copy of the errors without one field, so typing in a field clears only its own message.
const withoutError = <T>(errors: FormErrors<T>, field: keyof T): FormErrors<T> =>
	Object.fromEntries(Object.entries(errors).filter(([key]) => key !== field)) as FormErrors<T>

/** State for a form: its values, the error under each field, and whether it is being submitted. */
export const formReducer = <T>(state: FormState<T>, action: FormAction<T>): FormState<T> => {
	switch (action.type) {
		case 'SET_FIELD':
			return {
				...state,
				values: { ...state.values, [action.field]: action.value },
				errors: withoutError(state.errors, action.field),
			}
		case 'SET_ERRORS':
			return { ...state, errors: action.errors }
		case 'SUBMIT_START':
			return { ...state, errors: {}, submitting: true }
		case 'SUBMIT_END':
			return { ...state, submitting: false }
		case 'RESET':
			return createFormState(action.values)
	}
}
