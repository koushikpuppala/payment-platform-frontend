'use client'

import { useState } from 'react'
import { Button } from 'components/ui/Button'
import { PageHeader } from 'components/ui/PageHeader'
import { TextField } from 'components/ui/TextField'

/**
 * What the gallery puts inside the sign in card. A table does not belong in a 448px card, so this
 * shell shows a small form instead. It submits nothing: sign in is built in row 6.
 */
export const AuthDemoBody = () => {
	const [email, setEmail] = useState('')
	const [password, setPassword] = useState('')

	return (
		<>
			<PageHeader
				title='Sign in'
				description='Welcome back. Sign in to see your invoices and payments.'
			/>
			<div className='flex flex-col gap-4'>
				<TextField label='Email' name='email' type='email' value={email} onChange={setEmail} />
				<TextField
					label='Password'
					name='password'
					type='password'
					value={password}
					onChange={setPassword}
				/>
			</div>
			<Button className='w-full'>Sign in</Button>
		</>
	)
}
