'use client'

import { ErrorState } from 'components/ui/ErrorState'
import { useRouter } from 'next/navigation'

/** Shown instead of the payment status when the backend cannot be reached or answers with an error. Retrying reloads the page. */
export const PaymentUnavailable = () => {
	const router = useRouter()

	return (
		<ErrorState
			title='We cannot load this payment right now'
			message='The service is not reachable. Please try again in a moment.'
			onRetry={() => router.refresh()}
		/>
	)
}
