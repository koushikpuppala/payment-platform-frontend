'use client'

import { useReducer } from 'react'
import { Button } from 'components/ui/Button'
import { TextField } from 'components/ui/TextField'
import { createFormState, formReducer } from 'reducers/form'
import type { NoteFormProps } from 'types/components'
import type { NoteFormValues } from 'types/notes'
import { zodFieldErrors } from 'utils/zodErrors'
import { noteSchema } from 'validations/notes'

const EMPTY: NoteFormValues = { title: '', content: '' }

/**
 * Create and edit share this form. The flow of a submit:
 * validate in the browser (zod) -> call onSubmit (a server action) -> clear the form if it was saved.
 * The values, errors and "submitting" flag live in one reducer (see reducers/form.ts).
 */
export const NoteForm = ({
	initialValues = EMPTY,
	submitLabel,
	onSubmit,
	onCancel,
}: NoteFormProps) => {
	const [state, dispatch] = useReducer(formReducer<NoteFormValues>, createFormState(initialValues))

	const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()

		const parsed = noteSchema.safeParse(state.values)

		if (!parsed.success)
			return dispatch({ type: 'SET_ERRORS', errors: zodFieldErrors<NoteFormValues>(parsed.error) })

		dispatch({ type: 'SUBMIT_START' })

		const saved = await onSubmit(parsed.data)

		dispatch({ type: 'SUBMIT_END' })

		if (saved && initialValues === EMPTY) dispatch({ type: 'RESET', values: EMPTY })
	}

	return (
		<form onSubmit={handleSubmit} noValidate className='flex flex-col gap-3'>
			<TextField
				label='Title'
				name='title'
				value={state.values.title}
				error={state.errors.title}
				disabled={state.submitting}
				onChange={value => dispatch({ type: 'SET_FIELD', field: 'title', value })}
			/>
			<TextField
				multiline
				label='Content'
				name='content'
				value={state.values.content}
				error={state.errors.content}
				disabled={state.submitting}
				onChange={value => dispatch({ type: 'SET_FIELD', field: 'content', value })}
			/>
			<div className='flex gap-2'>
				<Button type='submit' disabled={state.submitting}>
					{state.submitting ? 'Saving…' : submitLabel}
				</Button>
				{onCancel ? (
					<Button variant='secondary' onClick={onCancel} disabled={state.submitting}>
						Cancel
					</Button>
				) : null}
			</div>
		</form>
	)
}
