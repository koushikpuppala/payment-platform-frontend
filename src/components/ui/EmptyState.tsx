import { Inbox } from 'lucide-react'
import type { EmptyStateProps } from 'types/components'

/** What a list shows when there is nothing in it: one line of plain copy and one next step. Never blank space. */
export const EmptyState = ({ title, description, action }: EmptyStateProps) => (
	<div className='flex flex-col items-center gap-3 px-4 py-12 text-center'>
		<div className='flex size-12 items-center justify-center rounded-lg bg-muted text-muted-foreground'>
			<Inbox aria-hidden='true' className='size-6' />
		</div>
		<div className='flex flex-col gap-1'>
			<p className='font-medium text-foreground'>{title}</p>
			{description ? <p className='text-sm text-muted-foreground'>{description}</p> : null}
		</div>
		{action}
	</div>
)
