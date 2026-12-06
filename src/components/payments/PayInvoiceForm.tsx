'use client'

import { createPayment } from 'actions/payments/createPayment'
import { Alert } from 'components/ui/Alert'
import { Button } from 'components/ui/Button'
import { Spinner } from 'components/ui/Spinner'
import { useActionState } from 'react'
import type { PayFormState, PayInvoiceFormProps } from 'types/payment'

const INITIAL_STATE: PayFormState = {}

/**
 * The Pay button of an open invoice (spec 0006 child 0002, AC-8). It posts to the `createPayment` server
 * action with a hidden invoice id and a hidden idempotency key made when the page rendered, so a double click is
 * one payment. It works without JavaScript: the browser posts the form and follows the redirect to Stripe.
 */
export const PayInvoiceForm = ({
	invoiceId,
	idempotencyKey,
	label = 'Pay now',
}: PayInvoiceFormProps) => {
	const [state, formAction, pending] = useActionState(createPayment, INITIAL_STATE)

	return (
		<form action={formAction} className='flex flex-col gap-3'>
			<input type='hidden' name='invoiceId' value={invoiceId} />
			<input type='hidden' name='idempotencyKey' value={idempotencyKey} />

			{state.error ? <Alert tone='danger' title={state.error.message} /> : null}

			<Button type='submit' disabled={pending} aria-busy={pending}>
				{pending ? (
					<>
						<Spinner decorative /> Opening the payment page
					</>
				) : (
					label
				)}
			</Button>
		</form>
	)
}
