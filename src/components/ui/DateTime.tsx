import type { DateTimeProps } from 'types/components'
import { formatDate } from 'utils/formatDate'

/** A moment in UTC (the repo prints every date in UTC, so the server and browser agree). */
export const DateTime = ({ iso }: DateTimeProps) => {
	// A value the API should never send. Show it as it came instead of breaking the page.
	if (Number.isNaN(new Date(iso).getTime())) return <span>{iso}</span>

	const text = formatDate(iso)

	return (
		<time dateTime={iso} title={`${text} UTC`}>
			{text}
		</time>
	)
}
