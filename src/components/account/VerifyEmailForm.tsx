'use client'

import { verifyEmail } from 'actions/account/verifyEmail'
import { Alert } from 'components/ui/Alert'
import { Button } from 'components/ui/Button'
import { Spinner } from 'components/ui/Spinner'
import { ROUTES } from 'constants/routes'
import Link from 'next/link'
import { useActionState } from 'react'
import type { AccountFormState, TokenFormProps } from 'types/account'

const INITIAL_STATE: AccountFormState = {}

/**
 * Verifies an email address (spec 0007 child 0002 AC-2, AC-11). Opening the link does nothing by itself: the address
 * is verified only when the person presses the button, so a mail scanner that fetches links cannot use the token up.
 */
export const VerifyEmailForm = ({ token }: TokenFormProps) => {
	const [state, formAction, pending] = useActionState(verifyEmail, INITIAL_STATE)

	if (state.done)
		return (
			<div className='flex flex-col gap-4'>
				<h1 className='text-xl font-semibold tracking-tight'>Email verified</h1>
				<Alert tone='success' title='Thank you, your email address is verified.' />
				<Link
					href={ROUTES.signIn}
					className='text-sm font-medium text-primary underline underline-offset-2'>
					Continue
				</Link>
			</div>
		)

	return (
		<form action={formAction} className='flex flex-col gap-4'>
			<header className='flex flex-col gap-1'>
				<h1 className='text-xl font-semibold tracking-tight'>Verify your email</h1>
				<p className='text-sm text-muted-foreground'>Press the button to confirm your address.</p>
			</header>

			{state.error ? <Alert tone='danger' title={state.error.message} /> : null}

			<input type='hidden' name='token' value={token} />

			<Button type='submit' disabled={pending} aria-busy={pending}>
				{pending ? (
					<>
						<Spinner decorative /> Verifying
					</>
				) : (
					'Verify my email'
				)}
			</Button>
		</form>
	)
}
