import { Avatar } from 'components/ui/Avatar'
import type { UserBadgeProps } from 'types/components'

/**
 * Who is using the page: an avatar, the name and a role label. It only draws what it is given. `UserMenu` reads the
 * signed in user and adds the Sign out button.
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
