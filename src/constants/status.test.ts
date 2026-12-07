// covers: AC-7
import { expect, it } from 'vitest'
import type { StatusKind, Tone } from 'types/status'
import { STATUS_TONES } from './status'

// The table of AC-7. If a status is added to a spec enum, add it here and in the map.
const EXPECTED: Record<StatusKind, Record<string, Tone>> = {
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

it('maps every known status of the eight kinds to its tone, and nothing else', () => {
	expect(STATUS_TONES).toEqual(EXPECTED)
})

it('keeps every key lower case, because lookups lower case the status', () => {
	for (const statuses of Object.values(STATUS_TONES)) {
		for (const key of Object.keys(statuses)) expect(key).toBe(key.toLowerCase())
	}
})
