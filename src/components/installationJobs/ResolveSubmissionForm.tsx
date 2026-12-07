'use client'

import { resolveSubmission } from 'actions/jobs/resolveSubmission'
import { Alert } from 'components/ui/Alert'
import { Button } from 'components/ui/Button'
import { TextField } from 'components/ui/TextField'
import { useActionState, useState } from 'react'
import type { JobActionState, ResolveSubmissionFormProps } from 'types/installationJob'

const INITIAL: JobActionState = {}

/**
 * The office decision on a held submission. Accept completes the job from it, reject closes it. The reason is
 * required and kept in the audit trail. The note is controlled, so it stays on screen after a refusal.
 */
export const ResolveSubmissionForm = ({ jobId, submissionId }: ResolveSubmissionFormProps) => {
	const [note, setNote] = useState('')
	const [state, formAction, pending] = useActionState(resolveSubmission, INITIAL)

	if (state.done) return <Alert tone='success' title='Your decision was saved.' />

	return (
		<form
			action={formAction}
			aria-label='Decide on this submission'
			className='flex flex-col gap-3'>
			<input type='hidden' name='jobId' value={jobId} />
			<input type='hidden' name='submissionId' value={submissionId} />
			{state.error ? <Alert tone='danger' title={state.error.message} /> : null}
			<TextField
				label='Reason for your decision'
				name='note'
				value={note}
				onChange={setNote}
				autoComplete='off'
				error={state.fieldErrors?.note ?? state.fieldErrors?.decision}
			/>
			<div className='flex gap-3'>
				<Button type='submit' name='decision' value='accept' disabled={pending}>
					Accept and complete the job
				</Button>
				<Button type='submit' name='decision' value='reject' variant='secondary' disabled={pending}>
					Reject
				</Button>
			</div>
		</form>
	)
}
