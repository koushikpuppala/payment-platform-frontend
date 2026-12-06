import { Skeleton } from 'components/ui/Skeleton'

/** The size of the user menu while it loads, so the top bar does not jump when it arrives. */
export const UserMenuFallback = () => (
	<div aria-hidden='true' className='flex items-center gap-3'>
		<Skeleton className='size-8 rounded-md' />
		<Skeleton className='hidden h-8 w-28 sm:block' />
	</div>
)
