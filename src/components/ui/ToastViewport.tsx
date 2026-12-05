import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'
import type { ToastViewportProps } from 'types/components'
import { classNames } from 'utils/classNames'
import { Button } from './Button'

// An icon beside the text, so the kind of message is never shown by colour alone.
const KINDS = {
	success: { border: 'border-success', icon: CircleCheck, ink: 'text-success' },
	error: { border: 'border-danger', icon: CircleAlert, ink: 'text-danger' },
	info: { border: 'border-border', icon: Info, ink: 'text-primary-ink' },
} as const

/** Draws the messages in a corner. `role='status'` makes screen readers announce each new one. */
export const ToastViewport = ({ toasts, onDismiss }: ToastViewportProps) => (
	<div role='status' aria-live='polite' className='fixed right-4 bottom-4 flex w-80 flex-col gap-2'>
		{toasts.map(entry => {
			const kind = KINDS[entry.type]
			const Icon = kind.icon

			return (
				<div
					key={entry.id}
					className={classNames(
						'flex items-start justify-between gap-3 rounded-lg border bg-overlay p-3 text-sm text-foreground shadow-(--shadow-overlay)',
						kind.border,
					)}>
					<Icon aria-hidden='true' className={classNames('size-4 shrink-0', kind.ink)} />
					<span className='flex-1'>{entry.message}</span>
					<Button
						variant='ghost'
						size='sm'
						className='px-2'
						onClick={() => onDismiss(entry.id)}
						aria-label='Dismiss message'>
						<X aria-hidden='true' className='size-4' />
					</Button>
				</div>
			)
		})}
	</div>
)
