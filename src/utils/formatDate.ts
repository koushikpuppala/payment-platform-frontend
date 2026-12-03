// A fixed time zone keeps the server and the browser printing the same text, which avoids hydration errors.
const formatter = new Intl.DateTimeFormat('en', {
	dateStyle: 'medium',
	timeStyle: 'short',
	timeZone: 'UTC',
})

/** '2026-12-03T12:11:31.633Z' becomes 'Dec 3, 2026, 12:11 PM'. */
export const formatDate = (iso: string): string => formatter.format(new Date(iso))
