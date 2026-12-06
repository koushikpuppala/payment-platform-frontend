const FORMAT = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' })

/** A moment as a calendar day in UTC, such as `Nov 30, 2026`. Invoice dates are days, so no time is shown. */
export const formatDay = (iso: string): string => FORMAT.format(new Date(iso))
