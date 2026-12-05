'use client'

import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import { X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from 'components/ui/Button'
import { NavIcon } from 'components/ui/NavIcon'
import { ThemeToggle } from 'components/ui/ThemeToggle'
import { NAV_LINK } from 'constants/styles'
import type { NavDrawerProps } from 'types/components'
import { currentNavItem } from 'utils/currentNavItem'

/**
 * The phone menu, shared by the three navigation shells. A left drawer: focus is trapped, Escape
 * and choosing a link close it, and focus returns to the menu button. The theme switch sits in its footer.
 */
export const NavDrawer = ({ items, open, onOpenChange }: NavDrawerProps) => {
	// `usePathname` is null outside a router (a test, a story). Nothing is marked current then.
	const current = currentNavItem(items, usePathname() ?? '')
	const close = () => onOpenChange(false)

	return (
		<Dialog open={open} onClose={onOpenChange} className='relative z-50'>
			<DialogBackdrop
				transition
				className='fixed inset-0 bg-scrim/60 motion-safe:transition-opacity motion-safe:duration-200 motion-safe:ease-out data-closed:opacity-0'
			/>
			<div className='fixed inset-0 flex'>
				<DialogPanel
					transition
					className='flex h-full w-72 max-w-[85%] flex-col border-r border-border bg-overlay text-foreground shadow-(--shadow-overlay) motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out data-closed:-translate-x-full'>
					<div className='flex items-center justify-between gap-2 border-b border-border p-4'>
						<DialogTitle className='text-lg font-semibold'>Menu</DialogTitle>
						<Button
							variant='ghost'
							size='sm'
							className='px-2'
							onClick={close}
							aria-label='Close menu'>
							<X aria-hidden='true' className='size-4' />
						</Button>
					</div>
					<nav aria-label='Main' className='flex-1 overflow-y-auto p-2'>
						<ul className='flex flex-col gap-1'>
							{items.map(item => (
								<li key={item.href}>
									<Link
										href={item.href}
										onClick={close}
										aria-current={item === current ? 'page' : undefined}
										className={NAV_LINK}>
										<NavIcon name={item.icon} />
										{item.label}
									</Link>
								</li>
							))}
						</ul>
					</nav>
					<div className='flex items-center justify-between gap-2 border-t border-border p-4'>
						<span className='text-sm text-muted-foreground'>Theme</span>
						<ThemeToggle />
					</div>
				</DialogPanel>
			</div>
		</Dialog>
	)
}
