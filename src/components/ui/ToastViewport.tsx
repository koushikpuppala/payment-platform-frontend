import type { ToastViewportProps } from 'types/components'
import { classNames } from 'utils/classNames'
import { Button } from './Button'

const STYLES = {
	success: 'border-green-600/60',
	error: 'border-red-600/60',
	info: 'border-foreground/30',
} as const

/** Draws the messages in a corner. `role='status'` makes screen readers announce each new one. */
export const ToastViewport = ({ toasts, onDismiss }: ToastViewportProps) => (
	<div role='status' aria-live='polite' className='fixed right-4 bottom-4 flex w-80 flex-col gap-2'>
		{toasts.map(entry => (
			<div
				key={entry.id}
				className={classNames(
					'flex items-start justify-between gap-3 rounded-md border bg-background p-3 text-sm shadow',
					STYLES[entry.type],
				)}>
				<span>{entry.message}</span>
				<Button
					variant='secondary'
					onClick={() => onDismiss(entry.id)}
					aria-label='Dismiss message'>
					×
				</Button>
			</div>
		))}
	</div>
)
