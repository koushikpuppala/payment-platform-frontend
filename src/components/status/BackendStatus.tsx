import { getBackendHealth } from 'actions/health/getBackendHealth'
import type { StatusRowProps } from 'types/components'

const Row = ({ label, up }: StatusRowProps) => (
	<div className='flex gap-3'>
		<dt className='w-28 shrink-0 font-mono font-medium'>{label}</dt>
		<dd className={up ? 'text-foreground/80' : 'font-medium text-red-700'}>{up ? 'up' : 'down'}</dd>
	</div>
)

/** Server component: asks the backend if it is ready and shows the answer. Render it inside Suspense. */
export const BackendStatus = async () => {
	const { result, error, message } = await getBackendHealth()

	if (error || !result) {
		return (
			<p role='alert' className='text-sm font-medium text-red-700'>
				Backend not ready: {message}
			</p>
		)
	}

	return (
		<dl className='flex flex-col gap-2 text-sm'>
			<Row label='backend' up={result.status === 'ok'} />
			<Row label='database' up={result.checks.database} />
			<Row label='redis' up={result.checks.redis} />
		</dl>
	)
}
