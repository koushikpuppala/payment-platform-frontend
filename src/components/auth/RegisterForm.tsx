'use client'

import { register } from 'actions/auth/register'
import { Alert } from 'components/ui/Alert'
import { Button } from 'components/ui/Button'
import { Spinner } from 'components/ui/Spinner'
import { TextField } from 'components/ui/TextField'
import { PASSWORD_MIN_LENGTH } from 'constants/auth'
import { ROUTES } from 'constants/routes'
import Link from 'next/link'
import { useActionState, useState } from 'react'
import type { AuthFormState } from 'types/auth'

const INITIAL_STATE: AuthFormState = {}

/**
 * The register form (spec 0005 AC-20). Same shape as the sign in form: it posts to the `register` server action, so
 * it works with JavaScript off, every field has a label and the right `autocomplete`, a refusal shows one `Alert`
 * and a refused field its own message, and the button shows a spinner while it sends.
 */
export const RegisterForm = () => {
	const [state, formAction, pending] = useActionState(register, INITIAL_STATE)
	const [name, setName] = useState(state.values?.name ?? '')
	const [email, setEmail] = useState(state.values?.email ?? '')
	const [password, setPassword] = useState('')

	return (
		<form action={formAction} className='flex flex-col gap-4'>
			<header className='flex flex-col gap-1'>
				<h1 className='text-xl font-semibold tracking-tight'>Create your account</h1>
				<p className='text-sm text-muted-foreground'>Register to see and pay your invoices.</p>
			</header>

			{state.error ? <Alert tone='danger' title={state.error.message} /> : null}

			<TextField
				label='Name'
				name='name'
				autoComplete='name'
				value={name}
				onChange={setName}
				error={state.fieldErrors?.name}
			/>
			<TextField
				label='Email'
				name='email'
				type='email'
				autoComplete='email'
				value={email}
				onChange={setEmail}
				error={state.fieldErrors?.email}
			/>
			<TextField
				label='Password'
				name='password'
				type='password'
				autoComplete='new-password'
				description={`At least ${PASSWORD_MIN_LENGTH} characters. Spaces are fine.`}
				value={password}
				onChange={setPassword}
				error={state.fieldErrors?.password}
			/>

			<Button type='submit' disabled={pending} aria-busy={pending}>
				{pending ? (
					<>
						<Spinner decorative /> Creating your account
					</>
				) : (
					'Create account'
				)}
			</Button>

			<p className='text-sm text-muted-foreground'>
				Already have an account?{' '}
				<Link
					href={ROUTES.signIn}
					className='font-medium text-primary underline underline-offset-2'>
					Sign in
				</Link>
			</p>
		</form>
	)
}
