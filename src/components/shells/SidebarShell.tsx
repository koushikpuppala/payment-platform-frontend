import { MobileNav } from 'components/shells/MobileNav'
import { NavLinks } from 'components/shells/NavLinks'
import { MAIN_ID, SkipLink } from 'components/shells/SkipLink'
import { UserBadge } from 'components/shells/UserBadge'
import { Wordmark } from 'components/shells/Wordmark'
import { Badge } from 'components/ui/Badge'
import { ThemeToggle } from 'components/ui/ThemeToggle'
import type { SidebarShellProps } from 'types/components'

/**
 * The frame staff and admin share: a left sidebar from `md` up, a top bar, a wide content area.
 * Compact density, so many payments fit on one screen. Below `md` the sidebar becomes the drawer.
 */
export const SidebarShell = ({ navItems, user, areaLabel, children }: SidebarShellProps) => (
	<div
		data-density='compact'
		className='flex min-h-screen bg-background text-(length:--text-body) text-foreground'>
		<SkipLink />
		<aside className='hidden w-60 shrink-0 flex-col gap-6 border-r border-border bg-card p-4 md:sticky md:top-0 md:flex md:h-screen'>
			<div className='flex items-center justify-between gap-2'>
				<Wordmark />
			</div>
			<div>
				<Badge tone='info'>{areaLabel}</Badge>
			</div>
			<NavLinks items={navItems} orientation='vertical' />
		</aside>
		<div className='flex min-w-0 flex-1 flex-col'>
			<header className='flex h-14 items-center gap-2 border-b border-border bg-card px-4 md:px-6 lg:px-8'>
				<MobileNav items={navItems} />
				<div className='md:hidden'>
					<Wordmark />
				</div>
				<div className='ml-auto flex items-center gap-3'>
					<div className='hidden md:block'>
						<ThemeToggle />
					</div>
					<UserBadge user={user} />
				</div>
			</header>
			<main
				id={MAIN_ID}
				className='flex flex-1 flex-col gap-(--gap-section) px-4 py-6 md:px-6 lg:px-8'>
				{children}
			</main>
		</div>
	</div>
)
