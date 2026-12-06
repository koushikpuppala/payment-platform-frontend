'use client'

import { ErrorState } from 'components/ui/ErrorState'
import { useRouter } from 'next/navigation'

/** Shown instead of the invoices when the backend cannot be reached or answers with an error. Retrying reloads the page. */
export const InvoicesUnavailable = () => {
	const router = useRouter()

	return (
		<ErrorState
			title='We cannot load your invoices right now'
			message='The service is not reachable. Please try again in a moment.'
			onRetry={() => router.refresh()}
		/>
	)
}
