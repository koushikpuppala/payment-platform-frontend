const DAY_MS = 24 * 60 * 60 * 1000

/** '2026-12-05' moved by one day is '2026-12-06'. Plain days in UTC, so no time zone changes the answer. */
export const shiftDay = (day: string, by: number): string =>
	new Date(Date.parse(`${day}T00:00:00.000Z`) + by * DAY_MS).toISOString().slice(0, 10)
