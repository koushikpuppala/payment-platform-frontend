import { MAIN_ID, SkipLink } from 'components/shells/SkipLink'
import { Wordmark } from 'components/shells/Wordmark'
import { Card } from 'components/ui/Card'
import { ThemeToggle } from 'components/ui/ThemeToggle'
import type { RootLayoutProps } from 'types/components'

/** Sign in and register: a centred card under the wordmark, the theme switch in the corner, no navigation. */
export const AuthShell = ({ children }: RootLayoutProps) => (
	<div
		data-density='comfortable'
		className='relative flex min-h-screen flex-col items-center justify-center gap-6 bg-background p-4 text-(length:--text-body) text-foreground'>
		<SkipLink />
		{/* The banner landmark: the wordmark and the theme switch sit in it, so no content is outside a landmark. */}
		<header className='flex flex-col items-center'>
			<div className='absolute top-4 right-4 md:top-6 md:right-6'>
				<ThemeToggle />
			</div>
			<Wordmark />
		</header>
		<main id={MAIN_ID} className='w-full max-w-md'>
			<Card className='flex flex-col gap-(--gap-section) p-(--pad-card)'>{children}</Card>
		</main>
	</div>
)
