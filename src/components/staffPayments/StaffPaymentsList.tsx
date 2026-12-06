import { listPayments } from 'actions/staffPayments/listPayments'
import { PaymentUnavailable } from 'components/payments/PaymentUnavailable'
import { StaffPaymentFilterForm } from 'components/staffPayments/StaffPaymentFilterForm'
import { StaffPaymentsTable } from 'components/staffPayments/StaffPaymentsTable'
import { EmptyState } from 'components/ui/EmptyState'
import {
	GATEWAYS,
	PAYMENT_STATUSES,
	STAFF_PAYMENT_FILTER_IDS,
	STAFF_PAYMENT_SORTABLE,
} from 'constants/staffPayments'
import type { PaymentQuery, StaffPaymentsListProps } from 'types/staffPayment'
import { parseListQuery } from 'validations/listQuery'

const isGateway = (value: unknown): boolean => GATEWAYS.includes(value as (typeof GATEWAYS)[number])

const isStatus = (value: unknown): value is (typeof PAYMENT_STATUSES)[number] =>
	PAYMENT_STATUSES.includes(value as (typeof PAYMENT_STATUSES)[number])

/**
 * The staff payment list. The address bar becomes the backend's query through `parseListQuery` (only a known sort and
 * known filters get through), the backend applies the caller's branches, and plain rows go to the client table.
 */
export const StaffPaymentsList = async ({ searchParams, area }: StaffPaymentsListProps) => {
	const parsed = parseListQuery(await searchParams, {
		sortAllowlist: STAFF_PAYMENT_SORTABLE,
		filterIds: STAFF_PAYMENT_FILTER_IDS,
	})
	const text = (key: string): string | undefined => {
		const value = parsed[key]

		return typeof value === 'string' ? value : undefined
	}
	const customer = text('customer')
	const query: PaymentQuery = {
		page: parsed.page,
		limit: parsed.limit,
		...(parsed.sort ? { sort: parsed.sort as PaymentQuery['sort'] } : {}),
		...(isStatus(parsed.status) ? { status: parsed.status } : {}),
		...(text('invoiceNumber') ? { invoiceNumber: text('invoiceNumber') } : {}),
		...(text('providerReference') ? { providerReference: text('providerReference') } : {}),
		// The backend refuses a one letter customer filter, so it is not sent.
		...(customer && customer.length >= 2 ? { customer } : {}),
		...(text('hasFailedAttempt') === 'true' ? { hasFailedAttempt: true as const } : {}),
		// Only an admin can see every branch and gateway, so only an admin's address may carry these two.
		...(area === 'admin' && isGateway(text('gateway'))
			? { gateway: text('gateway') as PaymentQuery['gateway'] }
			: {}),
		...(area === 'admin' && text('branch') ? { branch: text('branch') } : {}),
	}
	const outcome = await listPayments(query)

	if (!outcome.ok) return <PaymentUnavailable />

	const total = outcome.pagination?.total ?? outcome.result.length
	const filtered = Object.keys(query).some(key => !['page', 'limit', 'sort'].includes(key))

	return (
		<div className='flex flex-col gap-4'>
			<StaffPaymentFilterForm
				values={{
					status: text('status'),
					invoiceNumber: text('invoiceNumber'),
					providerReference: text('providerReference'),
					customer,
					hasFailedAttempt: query.hasFailedAttempt === true,
					gateway: query.gateway,
					branch: query.branch,
				}}
				area={area}
			/>
			{total === 0 && !filtered && parsed.page === 1 ? (
				<EmptyState
					title={area === 'admin' ? 'No payments yet' : 'No payments in your branches'}
					description={
						area === 'admin'
							? 'Payments from every branch will show up here.'
							: 'Payments for the branches you work in will show up here.'
					}
				/>
			) : (
				<StaffPaymentsTable rows={outcome.result} totalCount={total} area={area} />
			)}
		</div>
	)
}
