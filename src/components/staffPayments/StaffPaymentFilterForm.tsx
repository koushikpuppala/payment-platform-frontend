import { Button } from 'components/ui/Button'
import { Input } from 'components/ui/Input'
import { GATEWAYS, PAYMENT_STATUSES } from 'constants/staffPayments'
import { ROUTES } from 'constants/routes'
import Link from 'next/link'
import type { StaffPaymentFilterFormProps } from 'types/staffPayment'

const FIELD = 'flex flex-col gap-1 text-sm'

/**
 * The filters of the staff payment list. A plain GET form: submitting writes the filters into the address, so it works
 * without JavaScript and a filtered list can be bookmarked. Paging and sort live in the table below it.
 */
export const StaffPaymentFilterForm = ({ values, area }: StaffPaymentFilterFormProps) => (
	<form
		method='get'
		action={area === 'admin' ? ROUTES.adminPayments : ROUTES.staffPayments}
		aria-label='Filter payments'
		className='flex flex-wrap items-end gap-3'>
		<label className={FIELD}>
			Customer
			<Input name='customer' defaultValue={values.customer ?? ''} minLength={2} />
		</label>
		<label className={FIELD}>
			Invoice number
			<Input name='invoiceNumber' defaultValue={values.invoiceNumber ?? ''} />
		</label>
		<label className={FIELD}>
			Provider reference
			<Input name='providerReference' defaultValue={values.providerReference ?? ''} />
		</label>
		<label className={FIELD}>
			Status
			<select
				name='status'
				defaultValue={values.status ?? ''}
				className='h-(--control-h) rounded-md border border-input bg-card px-3'>
				<option value=''>All statuses</option>
				{PAYMENT_STATUSES.map(status => (
					<option key={status} value={status}>
						{status.charAt(0) + status.slice(1).toLowerCase()}
					</option>
				))}
			</select>
		</label>
		{area === 'admin' ? (
			<>
				<label className={FIELD}>
					Branch code
					<Input name='branch' defaultValue={values.branch ?? ''} />
				</label>
				<label className={FIELD}>
					Gateway
					<select
						name='gateway'
						defaultValue={values.gateway ?? ''}
						className='h-(--control-h) rounded-md border border-input bg-card px-3'>
						<option value=''>All gateways</option>
						{GATEWAYS.map(gateway => (
							<option key={gateway} value={gateway}>
								{gateway.charAt(0) + gateway.slice(1).toLowerCase()}
							</option>
						))}
					</select>
				</label>
			</>
		) : null}
		<label className='flex items-center gap-2 text-sm'>
			<input
				type='checkbox'
				name='hasFailedAttempt'
				value='true'
				defaultChecked={values.hasFailedAttempt}
			/>
			Had a failed attempt
		</label>
		<Button type='submit'>Apply filters</Button>
		<Link
			href={area === 'admin' ? ROUTES.adminPayments : ROUTES.staffPayments}
			className='text-sm font-medium text-primary-ink underline underline-offset-2'>
			Clear
		</Link>
	</form>
)
