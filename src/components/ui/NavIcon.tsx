'use client'

import {
	FileText,
	House,
	Landmark,
	LayoutDashboard,
	type LucideIcon,
	CreditCard,
	ScrollText,
	Search,
	Undo2,
	Users,
} from 'lucide-react'
import type { NavIconProps } from 'types/components'
import type { IconName } from 'types/navigation'

// The map lives on the client side: a server page passes the name, never the component.
const ICONS: Record<IconName, LucideIcon> = {
	home: House,
	invoices: FileText,
	payments: CreditCard,
	search: Search,
	dashboard: LayoutDashboard,
	gateways: Landmark,
	refunds: Undo2,
	audit: ScrollText,
	users: Users,
}

export const NavIcon = ({ name }: NavIconProps) => {
	const Icon = ICONS[name]

	return <Icon aria-hidden='true' className='size-4 shrink-0' />
}
