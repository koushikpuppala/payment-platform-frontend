'use client'

import { signOutEverywhere } from 'actions/account/signOutEverywhere'
import { Alert } from 'components/ui/Alert'
import { Button } from 'components/ui/Button'
import { Spinner } from 'components/ui/Spinner'
import { useActionState } from 'react'
import type { AccountFormState } from 'types/account'

const INITIAL_STATE: AccountFormState = {}

/** Signs out of every device (spec 0007 child 0002 AC-11). A plain form, so it works without JavaScript. */
export const SignOutEverywhereForm = () => {
	const [state, formAction, pending] = useActionState(signOutEverywhere, INITIAL_STATE)

	return (
		<form action={formAction} className='flex flex-col gap-3'>
			<header className='flex flex-col gap-1'>
				<h2 className='text-lg font-semibold tracking-tight'>Sign out of all devices</h2>
				<p className='text-sm text-muted-foreground'>
					Use this if you think someone else has your session. You will have to sign in again here
					too.
				</p>
			</header>
			{state.error ? <Alert tone='danger' title={state.error.message} /> : null}
			<Button type='submit' variant='secondary' disabled={pending} aria-busy={pending}>
				{pending ? (
					<>
						<Spinner decorative /> Signing out
					</>
				) : (
					'Sign out of all devices'
				)}
			</Button>
		</form>
	)
}
