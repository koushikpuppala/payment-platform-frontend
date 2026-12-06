import type { components, paths } from 'types/openapi.generated'

export type PaymentRow = components['schemas']['PaymentRow']
export type PaymentReview = components['schemas']['PaymentReview']
export type PaymentQuery = NonNullable<paths['/api/v1/payments']['get']['parameters']['query']>

export type StaffPaymentsListProps = {
	area: PaymentArea
	searchParams: Promise<Record<string, string | string[] | undefined>>
}
/** Which area draws a payment list or review: staff see their branches, admin sees every branch and can act. */
export type PaymentArea = 'staff' | 'admin'

export type StaffPaymentsTableProps = { rows: PaymentRow[]; totalCount: number; area: PaymentArea }
export type PaymentReviewViewProps = {
	review: PaymentReview
	/** Admin only: the reconcile button and the refund form. */
	actions?: React.ReactNode
	area: PaymentArea
}
export type StaffPaymentFilterFormProps = {
	area: PaymentArea
	values: Partial<Record<'status' | 'invoiceNumber' | 'providerReference' | 'customer', string>> & {
		hasFailedAttempt?: boolean
		gateway?: string
		branch?: string
	}
}

export type ReviewFieldProps = { label: string; children: React.ReactNode }
