import Link from 'next/link'
import { Button } from 'components/ui/Button'
import { EmptyState } from 'components/ui/EmptyState'
import type { PastTheEndProps } from 'types/dataTable'

/**
 * Shown when the address names a page the list does not have (an old link, or rows removed since).
 * The table does not jump to another page by itself: it says so and offers page 1.
 */
export const PastTheEnd = ({ totalPages, firstPageHref }: PastTheEndProps) => (
	<div className='rounded-lg border border-border bg-card'>
		<EmptyState
			title='This page is past the end'
			description={`The list has ${totalPages} ${totalPages === 1 ? 'page' : 'pages'}.`}
			action={
				<Button asChild variant='secondary'>
					<Link href={firstPageHref}>Go to page 1</Link>
				</Button>
			}
		/>
	</div>
)
