import Link from 'next/link'
import { GALLERY_PAGES } from 'components/design/fixtures'
import { SheetBody } from 'components/design/SheetBody'
import { ThemePanel } from 'components/design/ThemePanel'
import { ThemeToggle } from 'components/ui/ThemeToggle'
import { FOCUS_RING } from 'constants/styles'
import type { ComponentSheetProps } from 'types/components'
import { classNames } from 'utils/classNames'

const GALLERY_NOTE =
	'Every section is drawn twice, once in each mode, whatever the page theme is. Dialogs, menus, tooltips and toasts open on the page itself, so they follow the live theme above, not the panel they came from.'

/**
 * `/design`. With `?mode=light` or `?mode=dark` it draws one full width sheet and nothing else
 * (used for the review screenshots). Otherwise it shows both modes side by side.
 */
export const ComponentSheet = async ({ searchParams }: ComponentSheetProps) => {
	const { mode } = await searchParams

	if (mode === 'light' || mode === 'dark') {
		return (
			<ThemePanel theme={mode} className='min-h-screen rounded-none border-0'>
				<main className='mx-auto w-full max-w-5xl'>
					<SheetBody titleLevel='h1' />
				</main>
			</ThemePanel>
		)
	}

	return (
		<main className='mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-4 py-6 md:px-6 lg:px-8'>
			<header className='flex flex-wrap items-start justify-between gap-4'>
				<div className='flex max-w-3xl flex-col gap-1'>
					<h1 className='text-3xl font-semibold tracking-tight'>Design gallery</h1>
					<p className='text-muted-foreground'>{GALLERY_NOTE}</p>
				</div>
				<ThemeToggle />
			</header>
			<nav aria-label='Gallery pages' className='flex flex-wrap gap-x-4 gap-y-1 text-sm'>
				{GALLERY_PAGES.map(page => (
					<Link
						key={page.href}
						href={page.href}
						className={classNames('rounded-md text-primary-ink hover:underline', FOCUS_RING)}>
						{page.label}
					</Link>
				))}
			</nav>
			<div className='grid gap-6 lg:grid-cols-2'>
				<ThemePanel theme='light'>
					<SheetBody titleLevel='h2' modeLabel='Light mode' />
				</ThemePanel>
				<ThemePanel theme='dark'>
					<SheetBody titleLevel='h2' modeLabel='Dark mode' />
				</ThemePanel>
			</div>
		</main>
	)
}
