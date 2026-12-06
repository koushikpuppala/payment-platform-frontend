'use server'

import { RECONCILE_OUTCOME_FALLBACK, RECONCILE_OUTCOME_MESSAGES } from 'constants/admin'
import { adminPaymentPath } from 'constants/routes'
import { call } from 'lib/apiCall'
import { api } from 'lib/apiClient'
import { pathId } from 'lib/apiPath'
import { messageForAdminCode } from 'lib/adminMessages'
import { revalidatePath } from 'next/cache'
import type { AdminFormState } from 'types/admin'
import { reconcileSchema } from 'validations/admin'

/**
 * Asks the provider what happened to a payment and settles it (spec 0008 G-AC-1). The person sees what the provider
 * said, and the page then shows the new status.
 */
export const reconcilePayment = async (
	_previous: AdminFormState,
	formData: FormData,
): Promise<AdminFormState> => {
	const parsed = reconcileSchema.safeParse({ paymentId: formData.get('paymentId') })

	if (!parsed.success)
		return {
			error: { code: 'VALIDATION_FAILED', message: 'This page is out of date. Refresh it.' },
		}

	const result = await call(
		api.POST('/api/v1/payments/{id}/reconcile', {
			params: { path: { id: pathId(parsed.data.paymentId) } },
		}),
	)

	if (!result.ok)
		return {
			error: { code: result.code, message: messageForAdminCode(result.code, result.message) },
		}

	revalidatePath(adminPaymentPath(parsed.data.paymentId))

	return {
		done: true,
		outcome: RECONCILE_OUTCOME_MESSAGES[result.result.result] ?? RECONCILE_OUTCOME_FALLBACK,
	}
}
