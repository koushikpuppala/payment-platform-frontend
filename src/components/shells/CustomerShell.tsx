import { MobileNav } from 'components/shells/MobileNav'
import { NavLinks } from 'components/shells/NavLinks'
import { MAIN_ID, SkipLink } from 'components/shells/SkipLink'
import { UserBadge } from 'components/shells/UserBadge'
import { Wordmark } from 'components/shells/Wordmark'
import { ThemeToggle } from 'components/ui/ThemeToggle'
import type { ShellProps } from 'types/components'

/**
 * The customer frame: a top bar (wordmark, links, theme switch, user) and a centred column.
 * Comfortable density, made for a phone. It holds no sign in or role logic.
 */
export const CustomerShell = ({ navItems, user, children }: ShellProps) => (
	<div
		data-density='comfortable'
		className='flex min-h-screen flex-col bg-background text-(length:--text-body) text-foreground'>
		<SkipLink />
		<header className='border-b border-border bg-card'>
			<div className='mx-auto flex h-16 w-full max-w-5xl items-center gap-2 px-4 md:gap-6 md:px-6 lg:px-8'>
				<MobileNav items={navItems} />
				<Wordmark />
				<div className='hidden md:block'>
					<NavLinks items={navItems} orientation='horizontal' />
				</div>
				<div className='ml-auto flex items-center gap-3'>
					<div className='hidden md:block'>
						<ThemeToggle />
					</div>
					<UserBadge user={user} />
				</div>
			</div>
		</header>
		<main
			id={MAIN_ID}
			className='mx-auto flex w-full max-w-5xl flex-1 flex-col gap-(--gap-section) px-4 py-6 md:px-6 md:py-8 lg:px-8'>
			{children}
		</main>
	</div>
)
