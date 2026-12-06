import type { ClientErrorCode } from 'types/apiResult'
import type { components } from 'types/openapi.generated'

/** A payment started for an invoice, as the backend shows it. */
export type Payment = components['schemas']['Payment']

/** What the Pay form shows after the server action ran. It never redirects on a refusal. */
export type PayFormState = {
	error?: { code: ClientErrorCode; message: string }
}

export type PayInvoiceFormProps = {
	/** The button text. Defaults to `Pay now`. */
	label?: string
	invoiceId: string
	/** A UUID made when the page rendered, so a double click or a retry is one payment. */
	idempotencyKey: string
}

/** A payment as the status page reads it: the status, its invoice and its newest attempt. */
export type PaymentStatusResult = components['schemas']['PaymentStatusResult']

export type PaymentStatusViewProps = {
	payment: PaymentStatusResult
	/** A UUID made when the page rendered. It becomes the idempotency key of the Try again form. */
	idempotencyKey: string
}

export type PaymentPollerProps = {
	/** The address of the status page, for the "refresh" link. */
	href: string
}
