import type { LucideIcon } from 'lucide-react'

/** The kinds of status the API sends. Each has its own list of known values. */
export type StatusKind =
	| 'invoice'
	| 'payment'
	| 'attempt'
	| 'refund'
	| 'gateway'
	| 'user'
	| 'job'
	| 'submission'

/** How a status or badge is drawn. Every tone also has an icon and a text label, so colour is never alone. */
export type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

export type ToneStyle = {
	/** Background and ink classes of the tone. */
	className: string
	icon: LucideIcon
}
