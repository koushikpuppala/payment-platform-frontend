'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { NavIcon } from 'components/ui/NavIcon'
import { NAV_LINK } from 'constants/styles'
import type { NavLinksProps } from 'types/components'
import { classNames } from 'utils/classNames'
import { currentNavItem } from 'utils/currentNavItem'

/** The links of a shell. The page being shown is marked with `aria-current='page'`. */
export const NavLinks = ({ items, orientation }: NavLinksProps) => {
	const current = currentNavItem(items, usePathname() ?? '')

	return (
		<nav aria-label='Main'>
			<ul
				className={classNames(
					'flex gap-1',
					orientation === 'vertical' ? 'flex-col' : 'items-center',
				)}>
				{items.map(item => (
					<li key={item.href}>
						<Link
							href={item.href}
							aria-current={item === current ? 'page' : undefined}
							className={NAV_LINK}>
							<NavIcon name={item.icon} />
							{item.label}
						</Link>
					</li>
				))}
			</ul>
		</nav>
	)
}
