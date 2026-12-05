'use client'

import { useState } from 'react'
import { TextField } from 'components/ui/TextField'

/** The text field in each state it can be in. The first two are live, so type in them. */
export const FieldDemo = () => {
	const [email, setEmail] = useState('')
	const [note, setNote] = useState('')

	return (
		<div className='flex flex-col gap-4'>
			<TextField label='Customer email' name='email' value={email} onChange={setEmail} />
			<TextField
				label='Note for the finance team'
				name='note'
				value={note}
				onChange={setNote}
				multiline
			/>
			<TextField
				label='Invoice number'
				name='invoice'
				value='INV-2026-0042'
				onChange={() => {}}
				error='This invoice number is already used.'
			/>
			<TextField label='Currency' name='currency' value='INR' onChange={() => {}} disabled />
		</div>
	)
}
