export type FormErrors<T> = Partial<Record<keyof T, string>>

export type FormState<T> = {
	values: T
	errors: FormErrors<T>
	submitting: boolean
}

export type FormAction<T> =
	| { type: 'SET_FIELD'; field: keyof T; value: string }
	| { type: 'SET_ERRORS'; errors: FormErrors<T> }
	| { type: 'SUBMIT_START' }
	| { type: 'SUBMIT_END' }
	| { type: 'RESET'; values: T }
