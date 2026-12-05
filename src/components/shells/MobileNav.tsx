'use client'

import { Menu } from 'lucide-react'
import { useState } from 'react'
import { Button } from 'components/ui/Button'
import { NavDrawer } from 'components/ui/NavDrawer'
import type { MobileNavProps } from 'types/components'

/** The menu button below `md`, and the drawer it opens. The drawer returns focus to the button. */
export const MobileNav = ({ items }: MobileNavProps) => {
	const [open, setOpen] = useState(false)

	return (
		<div className='md:hidden'>
			<Button
				variant='ghost'
				className='w-(--control-h) px-0'
				aria-label='Open menu'
				aria-expanded={open}
				onClick={() => setOpen(true)}>
				<Menu aria-hidden='true' className='size-5' />
			</Button>
			<NavDrawer items={items} open={open} onOpenChange={setOpen} />
		</div>
	)
}
