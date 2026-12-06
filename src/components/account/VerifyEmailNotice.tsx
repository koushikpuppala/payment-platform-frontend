'use client'

import { resendVerification } from 'actions/account/resendVerification'
import { Alert } from 'components/ui/Alert'
import { Button } from 'components/ui/Button'
import { Spinner } from 'components/ui/Spinner'
import { useActionState } from 'react'
import type { AccountFormState } from 'types/account'

const INITIAL_STATE: AccountFormState = {}

/**
 * Reminds a customer to verify their email, with a button to send the mail again (spec 0007 child 0002 AC-11). It is a
 * notice, never a block: an unverified customer can still sign in and pay.
 */
export const VerifyEmailNotice = () => {
	const [state, formAction, pending] = useActionState(resendVerification, INITIAL_STATE)

	return (
		<Alert tone='info' title='Verify your email address'>
			<form action={formAction} className='flex flex-wrap items-center gap-3'>
				<span>
					{state.done
						? 'We sent you a new link. Check your inbox.'
						: (state.error?.message ?? 'We sent you a link when you registered.')}
				</span>
				<Button type='submit' size='sm' variant='secondary' disabled={pending} aria-busy={pending}>
					{pending ? (
						<>
							<Spinner decorative /> Sending
						</>
					) : (
						'Send it again'
					)}
				</Button>
			</form>
		</Alert>
	)
}
