import type { NavItem } from 'types/navigation'

/**
 * The item for the page being shown: the one whose `href` is the longest match for the path, so
 * `/admin` is not marked as well when `/admin/payments` is open. `undefined` when none match.
 */
export const currentNavItem = (items: NavItem[], pathname: string): NavItem | undefined =>
	items
		.filter(item => pathname === item.href || pathname.startsWith(`${item.href}/`))
		.sort((first, second) => second.href.length - first.href.length)[0]
