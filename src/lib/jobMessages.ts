import { messageForCode } from 'lib/errorMessages'
import type { ClientErrorCode } from 'types/apiResult'

/** What to tell staff when a job action fails. A `default` branch is required: the backend adds codes over time. */
export const messageForJobCode = (code: ClientErrorCode, fallback: string): string => {
	switch (code) {
		case 'VERSION_CONFLICT':
			return 'Someone changed this job after you opened it. Refresh the page and try again.'
		case 'JOB_NOT_OPEN':
			return 'This job is already completed or cancelled.'
		case 'JOB_ALREADY_COMPLETED':
			return 'This job was already completed by another submission.'
		case 'JOB_CHANGED':
			return 'The office changed this job after you opened it.'
		case 'DEVICE_ALREADY_INSTALLED':
			return 'A serial number you entered is already installed somewhere else. Check the serial numbers.'
		case 'NOT_FOUND':
			return 'We could not find that job in your branches.'
		case 'IDEMPOTENCY_KEY_REUSED':
			return 'This submission was already used for a different job. Start the completion again.'
		default:
			return messageForCode(code, fallback)
	}
}

/** Failures that say nothing about the submission itself, so it is kept on the device and sent again. */
export const isRetryableCode = (code: ClientErrorCode): boolean =>
	code === 'NETWORK_ERROR' ||
	code === 'SERVICE_UNAVAILABLE' ||
	code === 'GATEWAY_TIMEOUT' ||
	code === 'INTERNAL_ERROR' ||
	code === 'RATE_LIMITED'
