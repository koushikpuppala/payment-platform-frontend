'use client'

import { createRefund } from 'actions/admin/createRefund'
import { Alert } from 'components/ui/Alert'
import { Button } from 'components/ui/Button'
import { Select } from 'components/ui/Select'
import { Spinner } from 'components/ui/Spinner'
import { TextField } from 'components/ui/TextField'
import { REFUND_REASON_OPTIONS } from 'constants/admin'
import { useActionState, useState, startTransition } from 'react'
import type { FormEvent } from 'react'
import type { AdminFormState, RefundFormProps } from 'types/admin'

const INITIAL: AdminFormState = {}

/**
 * Starts a refund of one succeeded attempt (spec 0008 G-AC-1). The amount is typed in major units. A hidden key made
 * when the page rendered makes a double click one refund. Only succeeded attempts can be chosen. The fields are
 * controlled, so what the admin typed stays on screen after a refusal (React 19 clears an uncontrolled form after
 * every action); a started refund clears the amount.
 */
export const RefundForm = ({ paymentId, attempts, currency, idempotencyKey }: RefundFormProps) => {
	const refundable = attempts.filter(attempt => attempt.status === 'SUCCEEDED')
	const [attemptId, setAttemptId] = useState(refundable[0]?.id ?? '')
	const [amount, setAmount] = useState('')
	const [reason, setReason] = useState('CUSTOMER_REQUEST')
	const [state, formAction, pending] = useActionState(
		async (previous: AdminFormState, formData: FormData) => {
			const next = await createRefund(previous, formData)

			if (next.done) setAmount('')

			return next
		},
		INITIAL,
	)

	// React 19 resets a form after its action, and a reset puts a select back to its first option whatever the state
	// says. So with JavaScript the form is sent by hand and never reset; without it the plain `action` still posts.
	const submit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault()

		const data = new FormData(event.currentTarget)

		startTransition(() => formAction(data))
	}

	if (refundable.length === 0) return null

	return (
		<form action={formAction} onSubmit={submit} aria-label='Refund' className='flex flex-col gap-3'>
			<input type='hidden' name='paymentId' value={paymentId} />
			<input type='hidden' name='idempotencyKey' value={idempotencyKey} />
			<h2 className='text-lg font-semibold tracking-tight'>Refund</h2>
			{state.done ? (
				<Alert
					tone='success'
					title='The refund was started. It is pending until the provider confirms.'
				/>
			) : null}
			{state.error ? <Alert tone='danger' title={state.error.message} /> : null}
			<Select
				label='Attempt'
				name='attemptId'
				value={attemptId}
				onChange={setAttemptId}
				options={refundable.map(attempt => ({
					value: attempt.id,
					label: `Attempt ${attempt.attemptNumber} on ${attempt.gateway}`,
				}))}
			/>
			<TextField
				label={`Amount (${currency})`}
				name='amount'
				value={amount}
				onChange={setAmount}
				inputMode='decimal'
				autoComplete='off'
				error={state.fieldErrors?.amount}
			/>
			<Select
				label='Reason'
				name='reason'
				value={reason}
				onChange={setReason}
				options={REFUND_REASON_OPTIONS}
				error={state.fieldErrors?.reason}
			/>
			<div>
				<Button type='submit' disabled={pending} aria-busy={pending}>
					{pending ? (
						<>
							<Spinner decorative /> Starting
						</>
					) : (
						'Start refund'
					)}
				</Button>
			</div>
		</form>
	)
}
