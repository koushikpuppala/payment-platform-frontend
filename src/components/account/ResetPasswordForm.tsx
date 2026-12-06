'use client'

import { resetPassword } from 'actions/account/resetPassword'
import { Alert } from 'components/ui/Alert'
import { Button } from 'components/ui/Button'
import { Spinner } from 'components/ui/Spinner'
import { TextField } from 'components/ui/TextField'
import { PASSWORD_MIN_LENGTH } from 'constants/auth'
import { ROUTES } from 'constants/routes'
import Link from 'next/link'
import { useActionState, useState } from 'react'
import type { AccountFormState, TokenFormProps } from 'types/account'

const INITIAL_STATE: AccountFormState = {}

/**
 * Chooses a new password from a mailed link (spec 0007 child 0002 AC-11). The token rides in a hidden field and is
 * sent to the server action only. A bad or used link shows one message and a way to ask for a new one.
 */
export const ResetPasswordForm = ({ token }: TokenFormProps) => {
	const [state, formAction, pending] = useActionState(resetPassword, INITIAL_STATE)
	const [password, setPassword] = useState('')
	const [confirm, setConfirm] = useState('')

	if (state.done)
		return (
			<div className='flex flex-col gap-4'>
				<h1 className='text-xl font-semibold tracking-tight'>Password changed</h1>
				<Alert tone='success' title='Your password has been changed.'>
					You were signed out everywhere. Sign in with your new password.
				</Alert>
				<Link
					href={ROUTES.signIn}
					className='text-sm font-medium text-primary underline underline-offset-2'>
					Go to sign in
				</Link>
			</div>
		)

	return (
		<form action={formAction} className='flex flex-col gap-4'>
			<header className='flex flex-col gap-1'>
				<h1 className='text-xl font-semibold tracking-tight'>Choose a new password</h1>
				<p className='text-sm text-muted-foreground'>
					Use at least {PASSWORD_MIN_LENGTH} characters.
				</p>
			</header>

			{state.error ? (
				<Alert tone='danger' title={state.error.message}>
					{state.error.code === 'TOKEN_INVALID' ? (
						<Link href={ROUTES.forgotPassword} className='font-medium underline underline-offset-2'>
							Ask for a new link
						</Link>
					) : null}
				</Alert>
			) : null}

			<input type='hidden' name='token' value={token} />

			<TextField
				label='New password'
				name='password'
				type='password'
				autoComplete='new-password'
				value={password}
				onChange={setPassword}
				error={state.fieldErrors?.password}
			/>
			<TextField
				label='Repeat the new password'
				name='confirmPassword'
				type='password'
				autoComplete='new-password'
				value={confirm}
				onChange={setConfirm}
				error={state.fieldErrors?.confirmPassword}
			/>

			<Button type='submit' disabled={pending} aria-busy={pending}>
				{pending ? (
					<>
						<Spinner decorative /> Saving
					</>
				) : (
					'Change password'
				)}
			</Button>
		</form>
	)
}
