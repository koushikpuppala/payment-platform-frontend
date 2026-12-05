'use client'

import { useState } from 'react'
import { Checkbox } from 'components/ui/Checkbox'
import { Select } from 'components/ui/Select'
import { Switch } from 'components/ui/Switch'

const GATEWAYS = [
	{ value: 'all', label: 'All gateways' },
	{ value: 'stripe', label: 'Stripe' },
	{ value: 'razorpay', label: 'Razorpay' },
	{ value: 'cashfree', label: 'Cashfree' },
]

/** Select, checkbox and switch in each state. The first of each is live. */
export const ControlsDemo = () => {
	const [gateway, setGateway] = useState('all')
	const [receipt, setReceipt] = useState(true)
	const [enabled, setEnabled] = useState(true)

	return (
		<div className='flex flex-col gap-4'>
			<Select
				label='Gateway'
				description='Filter payments by where they were taken.'
				value={gateway}
				onChange={setGateway}
				options={GATEWAYS}
			/>
			<Select
				label='Currency'
				value='all'
				onChange={() => {}}
				options={GATEWAYS}
				error='Pick a gateway first.'
			/>
			<Checkbox
				label='Email me a receipt'
				description='Sent once the payment succeeds.'
				checked={receipt}
				onChange={setReceipt}
			/>
			<Checkbox
				label='Accept the terms'
				checked={false}
				onChange={() => {}}
				error='Accept to pay.'
			/>
			<Checkbox label='Locked option' checked onChange={() => {}} disabled />
			<Switch
				label='Gateway enabled'
				description='Turn it off to stop new payments.'
				checked={enabled}
				onChange={setEnabled}
			/>
			<Switch label='Maintenance mode' checked={false} onChange={() => {}} disabled />
		</div>
	)
}
