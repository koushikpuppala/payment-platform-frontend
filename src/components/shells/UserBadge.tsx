import { Avatar } from 'components/ui/Avatar'
import type { UserBadgeProps } from 'types/components'

/**
 * Who is using the page: an avatar, the name and a role label. Pages supply the data and the shell
 * holds no session logic. Row 6 (sign in) wraps this in a menu with sign out.
 */
export const UserBadge = ({ user }: UserBadgeProps) => (
	<div className='flex items-center gap-2'>
		<Avatar name={user.name} />
		<div className='sr-only min-w-0 flex-col leading-tight sm:not-sr-only sm:flex'>
			<span className='truncate text-sm font-medium text-foreground'>{user.name}</span>
			<span className='truncate text-xs text-muted-foreground'>{user.roleLabel}</span>
		</div>
	</div>
)
