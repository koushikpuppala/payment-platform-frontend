'use server'

import { paymentPath } from 'constants/routes'
import { call } from 'lib/apiCall'
import { api } from 'lib/apiClient'
import { messageForPaymentCode } from 'lib/paymentMessages'
import { redirect } from 'next/navigation'
import type { PayFormState } from 'types/payment'
import { isCheckoutUrl } from 'utils/isCheckoutUrl'
import { createPaymentSchema } from 'validations/payment'

const text = (value: FormDataEntryValue | null): string => (typeof value === 'string' ? value : '')

/**
 * Starts a payment for an invoice (spec 0006 child 0002, AC-8). Validates again (every export here is a public
 * endpoint), sends the invoice id and the idempotency key to the backend, and redirects the browser to Stripe's
 * hosted page. It sends no amount, currency or gateway: the backend works those out. A checkout address that is
 * not on Stripe is refused, and a missing one (the page already expired) goes to the payment status page.
 * Written for `useActionState`, so the form also works with JavaScript off.
 */
export const createPayment = async (
	_previous: PayFormState,
	formData: FormData,
): Promise<PayFormState> => {
	const parsed = createPaymentSchema.safeParse({
		invoiceId: text(formData.get('invoiceId')),
		idempotencyKey: text(formData.get('idempotencyKey')),
	})

	if (!parsed.success)
		return {
			error: {
				code: 'VALIDATION_FAILED',
				message: 'This page is out of date. Refresh it and try again.',
			},
		}

	const result = await call(
		api.POST('/api/v1/payments', {
			params: { header: { 'Idempotency-Key': parsed.data.idempotencyKey } },
			body: { invoiceId: parsed.data.invoiceId },
		}),
	)

	if (!result.ok)
		return {
			error: { code: result.code, message: messageForPaymentCode(result.code, result.message) },
		}

	const { checkoutUrl, paymentId } = result.result

	// `redirect` works by throwing, so it stays outside any try block.
	if (checkoutUrl === null) redirect(paymentPath(paymentId))

	if (!isCheckoutUrl(checkoutUrl))
		return {
			error: {
				code: 'BAD_REQUEST',
				message: 'We could not open the payment page. Please try again.',
			},
		}

	redirect(checkoutUrl)
}
