'use client'

import { createRefund } from 'actions/admin/createRefund'
import { Alert } from 'components/ui/Alert'
import { Button } from 'components/ui/Button'
import { Input } from 'components/ui/Input'
import { useActionState } from 'react'
import type { AdminFormState, RefundFormProps } from 'types/admin'

const INITIAL: AdminFormState = {}

/**
 * Starts a refund of one succeeded attempt (spec 0008 G-AC-1). The amount is typed in major units. A hidden key made
 * when the page rendered makes a double click one refund. Only succeeded attempts can be chosen.
 */
export const RefundForm = ({ paymentId, attempts, currency, idempotencyKey }: RefundFormProps) => {
	const [state, formAction, pending] = useActionState(createRefund, INITIAL)
	const refundable = attempts.filter(attempt => attempt.status === 'SUCCEEDED')

	if (refundable.length === 0) return null

	return (
		<form action={formAction} aria-label='Refund' className='flex flex-col gap-3'>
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
			<label className='flex flex-col gap-1 text-sm'>
				Attempt
				<select
					name='attemptId'
					className='h-(--control-h) rounded-md border border-input bg-card px-3'>
					{refundable.map(attempt => (
						<option key={attempt.id} value={attempt.id}>
							Attempt {attempt.attemptNumber} on {attempt.gateway}
						</option>
					))}
				</select>
			</label>
			<label className='flex flex-col gap-1 text-sm'>
				Amount ({currency})
				<Input
					name='amount'
					inputMode='decimal'
					autoComplete='off'
					invalid={Boolean(state.fieldErrors?.amount)}
				/>
				{state.fieldErrors?.amount ? (
					<span className='text-danger'>{state.fieldErrors.amount}</span>
				) : null}
			</label>
			<label className='flex flex-col gap-1 text-sm'>
				Reason
				<select
					name='reason'
					className='h-(--control-h) rounded-md border border-input bg-card px-3'>
					<option value='CUSTOMER_REQUEST'>Customer request</option>
					<option value='EXCESS_COLLECTION'>Excess money collected</option>
					<option value='OTHER'>Other</option>
				</select>
			</label>
			<div>
				<Button type='submit' disabled={pending} aria-busy={pending}>
					Start refund
				</Button>
			</div>
		</form>
	)
}
