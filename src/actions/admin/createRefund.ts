'use server'

import { adminPaymentPath, staffPaymentPath } from 'constants/routes'
import { call } from 'lib/apiCall'
import { api } from 'lib/apiClient'
import { messageForAdminCode } from 'lib/adminMessages'
import { revalidatePath } from 'next/cache'
import type { AdminFormState } from 'types/admin'
import { zodFieldErrors } from 'utils/zodErrors'
import { createRefundSchema } from 'validations/admin'

const text = (value: FormDataEntryValue | null): string => (typeof value === 'string' ? value : '')

/**
 * Starts a refund (spec 0008 G-AC-1). The amount is typed in major units and sent as a whole number of minor units,
 * with no float. The idempotency key is made when the page renders, so a double click is one refund.
 */
export const createRefund = async (
	_previous: AdminFormState,
	formData: FormData,
): Promise<AdminFormState> => {
	const parsed = createRefundSchema.safeParse({
		paymentId: text(formData.get('paymentId')),
		attemptId: text(formData.get('attemptId')),
		amount: text(formData.get('amount')),
		reason: text(formData.get('reason')),
		idempotencyKey: text(formData.get('idempotencyKey')),
	})

	if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error) }

	const result = await call(
		api.POST('/api/v1/refunds', {
			params: { header: { 'Idempotency-Key': parsed.data.idempotencyKey } },
			body: {
				paymentId: parsed.data.paymentId,
				attemptId: parsed.data.attemptId,
				amount: parsed.data.amount,
				reason: parsed.data.reason,
			},
		}),
	)

	if (!result.ok)
		return {
			error: { code: result.code, message: messageForAdminCode(result.code, result.message) },
		}

	// Staff hold the refund permission too (spec 0008 F-AC-5), so both review pages are refreshed.
	revalidatePath(adminPaymentPath(parsed.data.paymentId))
	revalidatePath(staffPaymentPath(parsed.data.paymentId))

	return { done: true }
}
