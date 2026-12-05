import { Badge } from 'components/ui/Badge'
import { STATUS_TONES } from 'constants/status'
import type { StatusBadgeProps } from 'types/components'
import { statusLabel } from 'utils/statusLabel'

/**
 * A status as a badge: a tone, one icon per tone and a text label that is always visible, in both
 * modes. A status the map does not know is drawn neutral with its raw text and never throws.
 */
export const StatusBadge = ({ kind, status }: StatusBadgeProps) => {
	// Own keys only: a status named `constructor` or `__proto__` must not find an object property.
	const tones = STATUS_TONES[kind]
	const key = status.toLowerCase()
	const tone = Object.hasOwn(tones, key) ? tones[key] : undefined

	return tone ? <Badge tone={tone}>{statusLabel(status)}</Badge> : <Badge>{status}</Badge>
}
