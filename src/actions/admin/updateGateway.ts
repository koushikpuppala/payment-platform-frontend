'use server'

import { ROUTES } from 'constants/routes'
import { call } from 'lib/apiCall'
import { api } from 'lib/apiClient'
import { messageForAdminCode } from 'lib/adminMessages'
import { revalidatePath } from 'next/cache'
import type { AdminFormState } from 'types/admin'
import { zodFieldErrors } from 'utils/zodErrors'
import { updateGatewaySchema } from 'validations/admin'

const text = (value: FormDataEntryValue | null): string => (typeof value === 'string' ? value : '')

/**
 * Turns a gateway on or off and sets its weight (spec 0008 G-AC-3). Validates again (every export here is a public
 * endpoint). The backend is the authority: it refuses a gateway with no keys and the last enabled gateway.
 */
export const updateGateway = async (
	_previous: AdminFormState,
	formData: FormData,
): Promise<AdminFormState> => {
	const enabled = formData.get('enabled') === 'on'
	const parsed = updateGatewaySchema.safeParse({
		gateway: text(formData.get('gateway')),
		enabled,
		// A disabled gateway always has weight 0, whatever the box says.
		weight: enabled ? text(formData.get('weight')) : '0',
	})

	if (!parsed.success) return { fieldErrors: zodFieldErrors(parsed.error) }

	const result = await call(
		api.PUT('/api/v1/gateways/{gateway}', {
			params: { path: { gateway: parsed.data.gateway } },
			body: { enabled: parsed.data.enabled, weight: parsed.data.weight },
		}),
	)

	if (!result.ok)
		return {
			error: { code: result.code, message: messageForAdminCode(result.code, result.message) },
		}

	revalidatePath(ROUTES.adminGateways)

	return { done: true }
}
