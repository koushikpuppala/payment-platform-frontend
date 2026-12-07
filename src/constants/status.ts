import type { StatusKind, Tone } from 'types/status'

// The statuses of the enums in spec 0002, and the tone each one is drawn in. Lookups ignore letter
// case, so keep the keys lower case. A status that is not here is drawn neutral with its raw text.
// Confirm the API's wire casing when rows 7, 8 and 22 add the enums to openapi.json, then take the
// keys from the schema enums.
export const STATUS_TONES: Record<StatusKind, Record<string, Tone>> = {
	invoice: { open: 'info', paid: 'success', void: 'neutral', credited: 'neutral' },
	payment: { pending: 'warning', paid: 'success', failed: 'danger', cancelled: 'neutral' },
	attempt: {
		created: 'info',
		pending: 'warning',
		succeeded: 'success',
		failed: 'danger',
		cancelled: 'neutral',
	},
	refund: { pending: 'warning', succeeded: 'success', failed: 'danger' },
	gateway: { healthy: 'success', degraded: 'warning', down: 'danger' },
	user: { active: 'success', suspended: 'danger' },
	job: { pending: 'info', assigned: 'warning', completed: 'success', cancelled: 'neutral' },
	submission: { accepted: 'success', needs_review: 'warning', rejected: 'neutral' },
}
