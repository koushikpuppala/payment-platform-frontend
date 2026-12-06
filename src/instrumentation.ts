/**
 * Runs once when the Next server starts (not during `next build`, and not on the edge runtime). A setting that
 * would make the rate limits trust the wrong address stops the server here, with the reason, instead of running
 * with a limit that does nothing (spec 0005 AC-23).
 */
export const register = async () => {
	if (process.env.NEXT_RUNTIME !== 'nodejs' || process.env.NEXT_PHASE === 'phase-production-build')
		return

	const { refuseToStartOnBadSettings } = await import('lib/refuseToStart')

	refuseToStartOnBadSettings()
}
