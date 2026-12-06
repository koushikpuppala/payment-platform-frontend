'use client'

import { Button } from 'components/ui/Button'
import { Checkbox } from 'components/ui/Checkbox'
import { Select } from 'components/ui/Select'
import { TextField } from 'components/ui/TextField'
import { ROUTES } from 'constants/routes'
import { GATEWAYS, PAYMENT_STATUSES } from 'constants/staffPayments'
import Link from 'next/link'
import { useState } from 'react'
import type { SelectOption } from 'types/components'
import type { StaffPaymentFilterFormProps } from 'types/staffPayment'

const titled = (value: string): string => value.charAt(0) + value.slice(1).toLowerCase()

const STATUS_OPTIONS: SelectOption[] = [
	{ value: '', label: 'All statuses' },
	...PAYMENT_STATUSES.map(status => ({ value: status, label: titled(status) })),
]
const GATEWAY_OPTIONS: SelectOption[] = [
	{ value: '', label: 'All gateways' },
	...GATEWAYS.map(gateway => ({ value: gateway, label: titled(gateway) })),
]

/**
 * The filters of the staff payment list. A plain GET form: submitting writes the filters into the address, so it works
 * without JavaScript and a filtered list can be bookmarked. Paging and sort live in the table below it. The fields
 * are the shared form parts (focus ring, labels and errors wired), started from the address.
 */
export const StaffPaymentFilterForm = ({ values, area }: StaffPaymentFilterFormProps) => {
	const [customer, setCustomer] = useState(values.customer ?? '')
	const [invoiceNumber, setInvoiceNumber] = useState(values.invoiceNumber ?? '')
	const [providerReference, setProviderReference] = useState(values.providerReference ?? '')
	const [status, setStatus] = useState(values.status ?? '')
	const [branch, setBranch] = useState(values.branch ?? '')
	const [gateway, setGateway] = useState(values.gateway ?? '')
	const [failed, setFailed] = useState(Boolean(values.hasFailedAttempt))
	const home = area === 'admin' ? ROUTES.adminPayments : ROUTES.staffPayments

	return (
		<form
			method='get'
			action={home}
			aria-label='Filter payments'
			className='flex flex-wrap items-end gap-3'>
			<TextField label='Customer' name='customer' value={customer} onChange={setCustomer} />
			<TextField
				label='Invoice number'
				name='invoiceNumber'
				value={invoiceNumber}
				onChange={setInvoiceNumber}
			/>
			<TextField
				label='Provider reference'
				name='providerReference'
				value={providerReference}
				onChange={setProviderReference}
			/>
			<Select
				label='Status'
				name='status'
				value={status}
				onChange={setStatus}
				options={STATUS_OPTIONS}
			/>
			{area === 'admin' ? (
				<>
					<TextField label='Branch code' name='branch' value={branch} onChange={setBranch} />
					<Select
						label='Gateway'
						name='gateway'
						value={gateway}
						onChange={setGateway}
						options={GATEWAY_OPTIONS}
					/>
				</>
			) : null}
			<Checkbox
				label='Had a failed attempt'
				name='hasFailedAttempt'
				value='true'
				checked={failed}
				onChange={setFailed}
			/>
			<Button type='submit'>Apply filters</Button>
			<Link
				href={home}
				className='text-sm font-medium text-primary-ink underline underline-offset-2'>
				Clear
			</Link>
		</form>
	)
}
