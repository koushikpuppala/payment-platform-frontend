'use client'

import { CircleAlert, RotateCw } from 'lucide-react'
import { Button } from 'components/ui/Button'
import type { ErrorStateProps } from 'types/components'

/** What a list or page shows when loading failed. It always offers a retry. */
export const ErrorState = ({
	title = 'Something went wrong',
	message,
	onRetry,
}: ErrorStateProps) => (
	<div role='alert' className='flex flex-col items-center gap-3 px-4 py-12 text-center'>
		<div className='flex size-12 items-center justify-center rounded-lg bg-danger-soft text-danger'>
			<CircleAlert aria-hidden='true' className='size-6' />
		</div>
		<div className='flex flex-col gap-1'>
			<p className='font-medium text-foreground'>{title}</p>
			<p className='text-sm text-muted-foreground'>{message}</p>
		</div>
		<Button variant='secondary' onClick={onRetry}>
			<RotateCw aria-hidden='true' className='size-4' />
			Try again
		</Button>
	</div>
)
