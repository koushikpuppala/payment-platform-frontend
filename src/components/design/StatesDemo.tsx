'use client'

import { EmptyState } from 'components/ui/EmptyState'
import { ErrorState } from 'components/ui/ErrorState'
import { Skeleton } from 'components/ui/Skeleton'
import { Spinner } from 'components/ui/Spinner'
import { Button } from 'components/ui/Button'

/** The three states every list has besides its rows. The error state needs a function, so it lives on the client. */
export const StatesDemo = () => (
	<div className='flex flex-col gap-4'>
		<div className='flex flex-col gap-3 rounded-lg border border-border p-4' aria-busy='true'>
			<Spinner label='Loading payments' />
			<Skeleton className='h-4 w-2/3' />
			<Skeleton className='h-4 w-full' />
			<Skeleton className='h-4 w-1/2' />
		</div>
		<div className='rounded-lg border border-border'>
			<EmptyState
				title='No payments yet'
				description='Payments show up here once a customer pays an invoice.'
				action={<Button variant='secondary'>View invoices</Button>}
			/>
		</div>
		<div className='rounded-lg border border-border'>
			<ErrorState
				message='The payments could not be loaded. Check your connection and try again.'
				onRetry={() => {}}
			/>
		</div>
	</div>
)
