import type { AvatarProps } from 'types/components'
import { initials } from 'utils/initials'

/** The letters of a name on a round accent well. Decoration: the name is always shown beside it. */
export const Avatar = ({ name }: AvatarProps) => (
	<span
		aria-hidden='true'
		className='flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground'>
		{initials(name)}
	</span>
)
