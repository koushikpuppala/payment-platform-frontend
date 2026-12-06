import { listPayments } from 'actions/staffPayments/listPayments'
import { InvoicesUnavailable } from 'components/invoices/InvoicesUnavailable'
import { StaffPaymentFilterForm } from 'components/staffPayments/StaffPaymentFilterForm'
import { StaffPaymentsTable } from 'components/staffPayments/StaffPaymentsTable'
import { EmptyState } from 'components/ui/EmptyState'
import {
	PAYMENT_STATUSES,
	STAFF_PAYMENT_FILTER_IDS,
	STAFF_PAYMENT_SORTABLE,
} from 'constants/staffPayments'
import type { PaymentQuery, StaffPaymentsListProps } from 'types/staffPayment'
import { parseListQuery } from 'validations/listQuery'

const isStatus = (value: unknown): value is (typeof PAYMENT_STATUSES)[number] =>
	PAYMENT_STATUSES.includes(value as (typeof PAYMENT_STATUSES)[number])

/**
 * The staff payment list. The address bar becomes the backend's query through `parseListQuery` (only a known sort and
 * known filters get through), the backend applies the caller's branches, and plain rows go to the client table.
 */
export const StaffPaymentsList = async ({ searchParams }: StaffPaymentsListProps) => {
	const parsed = parseListQuery(await searchParams, {
		sortAllowlist: STAFF_PAYMENT_SORTABLE,
		filterIds: STAFF_PAYMENT_FILTER_IDS,
	})
	const text = (key: string): string | undefined =>
		typeof parsed[key] === 'string' ? (parsed[key] as string) : undefined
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
	}
	const outcome = await listPayments(query)

	if (!outcome.ok) return <InvoicesUnavailable />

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
				}}
			/>
			{total === 0 && !filtered && parsed.page === 1 ? (
				<EmptyState
					title='No payments in your branches'
					description='Payments for the branches you work in will show up here.'
				/>
			) : (
				<StaffPaymentsTable rows={outcome.result} totalCount={total} />
			)}
		</div>
	)
}
