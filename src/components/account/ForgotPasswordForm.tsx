'use client'

import { forgotPassword } from 'actions/account/forgotPassword'
import { Alert } from 'components/ui/Alert'
import { Button } from 'components/ui/Button'
import { Spinner } from 'components/ui/Spinner'
import { TextField } from 'components/ui/TextField'
import { ROUTES } from 'constants/routes'
import Link from 'next/link'
import { useActionState, useState } from 'react'
import type { AccountFormState } from 'types/account'

const INITIAL_STATE: AccountFormState = {}

/**
 * Asks for a password reset mail (spec 0007 child 0002 AC-11). The confirmation is the same for every address, so it
 * never says whether an account exists. It posts to a server action, so it also works with JavaScript off.
 */
export const ForgotPasswordForm = () => {
	const [state, formAction, pending] = useActionState(forgotPassword, INITIAL_STATE)
	const [email, setEmail] = useState('')

	if (state.done)
		return (
			<div className='flex flex-col gap-4'>
				<h1 className='text-xl font-semibold tracking-tight'>Check your email</h1>
				<Alert tone='success' title='If that address has an account, a mail is on its way.'>
					The link works once and expires in 30 minutes.
				</Alert>
				<Link
					href={ROUTES.signIn}
					className='text-sm font-medium text-primary underline underline-offset-2'>
					Back to sign in
				</Link>
			</div>
		)

	return (
		<form action={formAction} className='flex flex-col gap-4'>
			<header className='flex flex-col gap-1'>
				<h1 className='text-xl font-semibold tracking-tight'>Forgot your password?</h1>
				<p className='text-sm text-muted-foreground'>
					Enter your email and we will send you a link to choose a new one.
				</p>
			</header>

			{state.error ? <Alert tone='danger' title={state.error.message} /> : null}

			<TextField
				label='Email'
				name='email'
				type='email'
				autoComplete='email'
				value={email}
				onChange={setEmail}
				error={state.fieldErrors?.email}
			/>

			<Button type='submit' disabled={pending} aria-busy={pending}>
				{pending ? (
					<>
						<Spinner decorative /> Sending
					</>
				) : (
					'Send the link'
				)}
			</Button>

			<Link
				href={ROUTES.signIn}
				className='text-sm font-medium text-primary underline underline-offset-2'>
				Back to sign in
			</Link>
		</form>
	)
}
