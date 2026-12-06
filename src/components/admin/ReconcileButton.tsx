'use client'

import { reconcilePayment } from 'actions/admin/reconcilePayment'
import { Alert } from 'components/ui/Alert'
import { Button } from 'components/ui/Button'
import { Spinner } from 'components/ui/Spinner'
import { useActionState } from 'react'
import type { AdminFormState, ReconcileButtonProps } from 'types/admin'

const INITIAL: AdminFormState = {}

/** Asks the provider what happened and settles the payment (spec 0008 G-AC-1). Safe to press again. */
export const ReconcileButton = ({ paymentId }: ReconcileButtonProps) => {
	const [state, formAction, pending] = useActionState(reconcilePayment, INITIAL)

	return (
		<form action={formAction} className='flex flex-col gap-3'>
			<input type='hidden' name='paymentId' value={paymentId} />
			{state.done ? (
				<Alert tone='success' title='Checked with the provider. The status above is up to date.' />
			) : null}
			{state.error ? <Alert tone='danger' title={state.error.message} /> : null}
			<div>
				<Button type='submit' variant='secondary' disabled={pending} aria-busy={pending}>
					{pending ? (
						<>
							<Spinner decorative /> Checking
						</>
					) : (
						'Reconcile with the provider'
					)}
				</Button>
			</div>
		</form>
	)
}
