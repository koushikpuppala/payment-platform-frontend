'use client'

import { changePassword } from 'actions/account/changePassword'
import { Alert } from 'components/ui/Alert'
import { Button } from 'components/ui/Button'
import { Spinner } from 'components/ui/Spinner'
import { TextField } from 'components/ui/TextField'
import { PASSWORD_MIN_LENGTH } from 'constants/auth'
import { useActionState, useState } from 'react'
import type { AccountFormState } from 'types/account'

const INITIAL_STATE: AccountFormState = {}

/** Changes the signed in user's password (spec 0007 child 0002 AC-11). Other devices are signed out, this one stays. */
export const ChangePasswordForm = () => {
	const [state, formAction, pending] = useActionState(changePassword, INITIAL_STATE)
	const [current, setCurrent] = useState('')
	const [next, setNext] = useState('')
	const [confirm, setConfirm] = useState('')

	return (
		<form action={formAction} className='flex flex-col gap-4'>
			<header className='flex flex-col gap-1'>
				<h2 className='text-lg font-semibold tracking-tight'>Change your password</h2>
				<p className='text-sm text-muted-foreground'>
					Use at least {PASSWORD_MIN_LENGTH} characters. Your other devices are signed out.
				</p>
			</header>

			{state.done ? <Alert tone='success' title='Your password has been changed.' /> : null}
			{state.error && !state.fieldErrors?.currentPassword ? (
				<Alert tone='danger' title={state.error.message} />
			) : null}

			<TextField
				label='Current password'
				name='currentPassword'
				type='password'
				autoComplete='current-password'
				value={current}
				onChange={setCurrent}
				error={state.fieldErrors?.currentPassword}
			/>
			<TextField
				label='New password'
				name='newPassword'
				type='password'
				autoComplete='new-password'
				value={next}
				onChange={setNext}
				error={state.fieldErrors?.newPassword}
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
