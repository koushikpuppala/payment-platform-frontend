'use client'

import { signIn } from 'actions/auth/signIn'
import { Alert } from 'components/ui/Alert'
import { Button } from 'components/ui/Button'
import { Spinner } from 'components/ui/Spinner'
import { TextField } from 'components/ui/TextField'
import { ROUTES } from 'constants/routes'
import Link from 'next/link'
import { useActionState, useState } from 'react'
import type { SignInFormProps } from 'types/components'
import type { AuthFormState } from 'types/auth'

const INITIAL_STATE: AuthFormState = {}

/**
 * The sign in form (spec 0005 AC-20). It posts to the `signIn` server action, so it also works with JavaScript off:
 * the browser sends the fields and the page comes back with the same messages. Every field has a visible label and
 * the right `autocomplete`, a refusal shows one `Alert` and, for a field the server refused, one message under it.
 */
export const SignInForm = ({ next, suspended }: SignInFormProps) => {
	const [state, formAction, pending] = useActionState(signIn, INITIAL_STATE)
	const [email, setEmail] = useState(state.values?.email ?? '')
	const [password, setPassword] = useState('')

	return (
		<form action={formAction} className='flex flex-col gap-4'>
			<header className='flex flex-col gap-1'>
				<h1 className='text-xl font-semibold tracking-tight'>Sign in</h1>
				<p className='text-sm text-muted-foreground'>
					Welcome back. Enter your email and password to continue.
				</p>
			</header>

			{suspended ? (
				<Alert tone='warning' title='This account is suspended.'>
					Please contact support if you think this is a mistake.
				</Alert>
			) : null}

			{state.error ? <Alert tone='danger' title={state.error.message} /> : null}

			{next ? <input type='hidden' name='next' value={next} /> : null}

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
				autoComplete='current-password'
				value={password}
				onChange={setPassword}
				error={state.fieldErrors?.password}
			/>

			<Button type='submit' disabled={pending} aria-busy={pending}>
				{pending ? (
					<>
						<Spinner decorative /> Signing in
					</>
				) : (
					'Sign in'
				)}
			</Button>

			<p className='text-sm text-muted-foreground'>
				New here?{' '}
				<Link
					href={ROUTES.register}
					className='font-medium text-primary underline underline-offset-2'>
					Create an account
				</Link>
			</p>
		</form>
	)
}
