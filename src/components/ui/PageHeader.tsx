import Link from 'next/link'
import { FOCUS_RING } from 'constants/styles'
import type { PageHeaderProps } from 'types/components'
import { classNames } from 'utils/classNames'

/** The title of a page: breadcrumbs, one heading, a line of context and the page's main actions. */
export const PageHeader = ({
	title,
	description,
	actions,
	breadcrumbs,
	as: Heading = 'h1',
	breadcrumbLabel = 'Breadcrumb',
}: PageHeaderProps) => (
	<header className='flex flex-wrap items-start justify-between gap-4'>
		<div className='flex min-w-0 flex-col gap-1'>
			{breadcrumbs?.length ? (
				<nav aria-label={breadcrumbLabel}>
					<ol className='flex flex-wrap items-center gap-1 text-sm text-muted-foreground'>
						{breadcrumbs.map((crumb, index) => (
							<li key={crumb.label} className='flex items-center gap-1'>
								{index > 0 ? <span aria-hidden='true'>/</span> : null}
								{crumb.href ? (
									<Link
										href={crumb.href}
										className={classNames(
											'rounded-md text-primary-ink hover:underline',
											FOCUS_RING,
										)}>
										{crumb.label}
									</Link>
								) : (
									<span aria-current='page'>{crumb.label}</span>
								)}
							</li>
						))}
					</ol>
				</nav>
			) : null}
			<Heading className='text-2xl font-semibold tracking-tight text-foreground md:text-3xl'>
				{title}
			</Heading>
			{description ? <p className='text-muted-foreground'>{description}</p> : null}
		</div>
		{actions ? <div className='flex flex-wrap items-center gap-2'>{actions}</div> : null}
	</header>
)
