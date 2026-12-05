import type { Money } from 'types/money'
import type { StatusKind } from 'types/status'

export type SwatchSpec = {
	/** The colour token name, without the leading dashes. */
	token: string
	role: string
	/** The utility class that paints it. Written out in full so Tailwind can see it. */
	className: string
}

export type TypeScaleRow = {
	name: string
	className: string
	sample: string
}

export type StatusSample = {
	kind: StatusKind
	/** The known statuses of that kind, from the real map. */
	statuses: string[]
}

/** One row of the sample table in a shell page. */
export type ShellRow = {
	reference: string
	party: string
	kind: StatusKind
	status: string
	money: Money
	iso: string
}

/** One payment of the gallery table. The gallery list answers like the backend would, from these. */
export type DemoPayment = {
	reference: string
	customer: string
	status: string
	amount: Money
	createdAt: string
}

export type DemoPaymentPage = {
	rows: DemoPayment[]
	/** The number of payments on all pages that match. */
	total: number
}

export type GalleryPage = {
	label: string
	href: string
}
