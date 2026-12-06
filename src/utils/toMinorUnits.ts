/**
 * A money amount typed in major units (`800`, `800.5`, `800.50`) to minor units (paise, cents) as a whole number,
 * with no floating point. Returns null for anything that is not a plain positive amount with at most two decimals.
 */
export const toMinorUnits = (text: string): number | null => {
	const match = /^(\d{1,12})(?:\.(\d{1,2}))?$/.exec(text.trim())

	if (!match) return null

	const minor = Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0') || '0')

	return minor > 0 && Number.isSafeInteger(minor) ? minor : null
}
