import type { components, paths } from 'types/openapi.generated'

export type PaymentRow = components['schemas']['PaymentRow']
export type PaymentReview = components['schemas']['PaymentReview']
export type PaymentQuery = NonNullable<paths['/api/v1/payments']['get']['parameters']['query']>

export type StaffPaymentsListProps = {
	searchParams: Promise<Record<string, string | string[] | undefined>>
}
export type StaffPaymentsTableProps = { rows: PaymentRow[]; totalCount: number }
export type PaymentReviewViewProps = { review: PaymentReview }
export type StaffPaymentFilterFormProps = {
	values: Partial<Record<'status' | 'invoiceNumber' | 'providerReference' | 'customer', string>> & {
		hasFailedAttempt?: boolean
	}
}
