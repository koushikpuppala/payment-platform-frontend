'use client'

import { updateGateway } from 'actions/admin/updateGateway'
import { Alert } from 'components/ui/Alert'
import { Button } from 'components/ui/Button'
import { Checkbox } from 'components/ui/Checkbox'
import { Spinner } from 'components/ui/Spinner'
import { StatusBadge } from 'components/ui/StatusBadge'
import { TextField } from 'components/ui/TextField'
import { useActionState, useState } from 'react'
import type { AdminFormState, GatewayFormProps } from 'types/admin'

const INITIAL: AdminFormState = {}

/**
 * One gateway: its health, a switch and a weight (spec 0008 G-AC-3). A plain form that posts to a server action, so it
 * works without JavaScript. A gateway with no keys on this server cannot be switched on, and the page says so. The
 * fields are controlled, so a refused save keeps showing what was refused instead of snapping back.
 */
export const GatewayForm = ({ gateway }: GatewayFormProps) => {
	const [state, formAction, pending] = useActionState(updateGateway, INITIAL)
	const [enabled, setEnabled] = useState(gateway.enabled)
	const [weight, setWeight] = useState(String(gateway.weight))

	return (
		<form
			action={formAction}
			aria-label={`${gateway.gateway} settings`}
			className='flex flex-col gap-3 rounded-md border border-border p-4'>
			<input type='hidden' name='gateway' value={gateway.gateway} />
			<div className='flex flex-wrap items-center gap-3'>
				<h2 className='text-base font-semibold'>{gateway.gateway}</h2>
				<StatusBadge kind='gateway' status={gateway.health.status} />
			</div>
			{gateway.available ? null : (
				<Alert tone='warning' title='No provider keys on this server'>
					Set the keys in the server settings to switch this gateway on.
				</Alert>
			)}
			{state.done ? <Alert tone='success' title='Saved' /> : null}
			{state.error ? <Alert tone='danger' title={state.error.message} /> : null}
			<Checkbox
				label='Enabled'
				name='enabled'
				checked={enabled}
				onChange={setEnabled}
				disabled={!gateway.available}
			/>
			<TextField
				label='Weight (0 to 100)'
				name='weight'
				value={weight}
				onChange={setWeight}
				inputMode='numeric'
				autoComplete='off'
				error={state.fieldErrors?.weight}
			/>
			<Button type='submit' disabled={pending} aria-busy={pending}>
				{pending ? (
					<>
						<Spinner decorative /> Saving
					</>
				) : (
					`Save ${gateway.gateway.toLowerCase()}`
				)}
			</Button>
		</form>
	)
}
