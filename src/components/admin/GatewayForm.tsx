'use client'

import { updateGateway } from 'actions/admin/updateGateway'
import { Alert } from 'components/ui/Alert'
import { Button } from 'components/ui/Button'
import { Input } from 'components/ui/Input'
import { StatusBadge } from 'components/ui/StatusBadge'
import { useActionState, useId } from 'react'
import type { AdminFormState, GatewayFormProps } from 'types/admin'

const INITIAL: AdminFormState = {}

/**
 * One gateway: its health, a switch and a weight (spec 0008 G-AC-3). A plain form that posts to a server action, so it
 * works without JavaScript. A gateway with no keys on this server cannot be switched on, and the page says so.
 */
export const GatewayForm = ({ gateway }: GatewayFormProps) => {
	const [state, formAction, pending] = useActionState(updateGateway, INITIAL)
	const weightId = useId()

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
			<label className='flex items-center gap-2 text-sm'>
				<input
					type='checkbox'
					name='enabled'
					defaultChecked={gateway.enabled}
					disabled={!gateway.available}
				/>
				Enabled
			</label>
			<label className='flex flex-col gap-1 text-sm' htmlFor={weightId}>
				Weight (0 to 100)
				<Input
					id={weightId}
					name='weight'
					type='number'
					min={0}
					max={100}
					defaultValue={gateway.weight}
					invalid={Boolean(state.fieldErrors?.weight)}
				/>
				{state.fieldErrors?.weight ? (
					<span className='text-danger'>{state.fieldErrors.weight}</span>
				) : null}
			</label>
			<Button type='submit' disabled={pending} aria-busy={pending}>
				Save {gateway.gateway.toLowerCase()}
			</Button>
		</form>
	)
}
