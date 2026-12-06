'use client'

import { ErrorState } from 'components/ui/ErrorState'
import { useRouter } from 'next/navigation'

/**
 * Shown instead of a protected page when renewing the session failed because the backend could not be reached
 * (spec 0005 AC-18). The person is still signed in, so this offers a retry and not the sign in page.
 */
export const SessionUnavailable = () => {
	const router = useRouter()

	return (
		<ErrorState
			title='We cannot check your session right now'
			message='The service is not reachable. You are still signed in. Please try again in a moment.'
			onRetry={() => router.refresh()}
		/>
	)
}
