import { ChevronLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { FOCUS_RING } from 'constants/styles'
import type { PaginationProps } from 'types/components'
import { classNames } from 'utils/classNames'

const ITEM =
	'inline-flex h-(--control-h) min-w-(--control-h) items-center justify-center rounded-md px-2 text-sm font-medium'

/** The page numbers to show: the first, the last, the current one and its neighbours, with gaps as null. */
export const pageWindow = (page: number, totalPages: number): (number | null)[] => {
	const wanted = new Set([1, totalPages, page - 1, page, page + 1])
	const pages = [...wanted].filter(item => item >= 1 && item <= totalPages).sort((a, b) => a - b)

	return pages.flatMap((item, index) =>
		index > 0 && item - (pages[index - 1] as number) > 1 ? [null, item] : [item],
	)
}

/**
 * Page links for a list. They are real links, so a page can be shared or opened in a new tab.
 * With `onNavigate` (given from a client component) a plain click is handled by the caller and a
 * click with a modifier key still opens the link. Without it no event handler is attached at all,
 * so a server component can draw it: a function cannot cross from a server file to a client one. Renders nothing when there is only one page.
 */
export const Pagination = ({
	page,
	totalPages,
	buildHref,
	onNavigate,
	label = 'Pagination',
}: PaginationProps) => {
	if (totalPages <= 1) return null

	const link = (target: number, label: string, children: ReactNode, current = false) => (
		<Link
			href={buildHref(target)}
			aria-label={label}
			aria-current={current ? 'page' : undefined}
			onClick={
				onNavigate
					? event => {
							if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

							event.preventDefault()
							onNavigate(target)
						}
					: undefined
			}
			className={classNames(
				ITEM,
				'motion-safe:transition-colors',
				current
					? 'bg-primary text-primary-foreground'
					: 'text-foreground hover:bg-accent hover:text-accent-foreground',
				FOCUS_RING,
			)}>
			{children}
		</Link>
	)
	// Unavailable at either end: a real disabled button, which every screen reader announces as dimmed.
	const disabled = (label: string, children: ReactNode) => (
		<button
			type='button'
			disabled
			aria-label={label}
			className={classNames(ITEM, 'cursor-not-allowed text-muted-foreground opacity-50')}>
			{children}
		</button>
	)

	return (
		<nav aria-label={label}>
			<ul className='flex flex-wrap items-center gap-1'>
				<li>
					{page > 1
						? link(page - 1, 'Previous page', <ChevronLeft aria-hidden='true' className='size-4' />)
						: disabled('Previous page', <ChevronLeft aria-hidden='true' className='size-4' />)}
				</li>
				{pageWindow(page, totalPages).map((item, index) => (
					<li key={item ?? `${index}-gap`}>
						{item === null ? (
							<span aria-hidden='true' className={classNames(ITEM, 'text-muted-foreground')}>
								…
							</span>
						) : (
							link(item, `Page ${item}`, item, item === page)
						)}
					</li>
				))}
				<li>
					{page < totalPages
						? link(page + 1, 'Next page', <ChevronRight aria-hidden='true' className='size-4' />)
						: disabled('Next page', <ChevronRight aria-hidden='true' className='size-4' />)}
				</li>
			</ul>
		</nav>
	)
}
