import { LoaderCircle } from 'lucide-react'
import type { SpinnerProps } from 'types/components'

/**
 * Spins only when the person has not asked for reduced motion. Then it stays a still icon, and the
 * word beside it still says that something is loading.
 */
export const Spinner = ({ label = 'Loading', decorative = false }: SpinnerProps) => {
	const icon = (
		<LoaderCircle aria-hidden='true' className='size-4 shrink-0 motion-safe:animate-spin' />
	)

	if (decorative) return icon

	return (
		<span role='status' className='inline-flex items-center gap-2 text-sm text-muted-foreground'>
			{icon}
			<span>{label}</span>
		</span>
	)
}
