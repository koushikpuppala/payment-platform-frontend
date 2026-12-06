import { startupProblems } from 'lib/startupChecks'

/**
 * Checks the settings and stops the process, saying why, when one is wrong (spec 0005 AC-23). Kept apart from
 * `instrumentation.ts` because `process.exit` is a Node API: `instrumentation.ts` is also compiled for the edge
 * runtime, which would warn about it. This file is only ever imported on the Node runtime.
 */
export const refuseToStartOnBadSettings = () => {
	const problems = startupProblems(process.env)

	if (problems.length === 0) return

	for (const problem of problems) console.error(`Refusing to start: ${problem}`)

	process.exit(1)
}
