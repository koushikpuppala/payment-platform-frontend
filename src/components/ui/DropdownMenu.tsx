'use client'

import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react'
import { ChevronDown } from 'lucide-react'
import Link from 'next/link'
import { FOCUS_RING } from 'constants/styles'
import type { DropdownMenuProps } from 'types/components'
import { classNames } from 'utils/classNames'

const ITEM =
	'flex w-full cursor-pointer items-center rounded-md px-3 py-2 text-left text-sm data-focus:bg-accent data-focus:text-accent-foreground'

/** A button that opens a short list of actions or links. Arrow keys move, Enter picks, Escape closes. */
export const DropdownMenu = ({ label, items }: DropdownMenuProps) => (
	<Menu>
		<MenuButton
			className={classNames(
				'inline-flex h-(--control-h) items-center justify-center gap-2 rounded-md border border-input bg-card px-4 text-sm font-medium text-foreground',
				'motion-safe:transition-colors hover:bg-accent hover:text-accent-foreground',
				FOCUS_RING,
			)}>
			{label}
			<ChevronDown aria-hidden='true' className='size-4' />
		</MenuButton>
		<MenuItems
			anchor='bottom end'
			transition
			className='z-50 mt-1 w-56 rounded-lg border border-border bg-overlay p-1 text-foreground shadow-(--shadow-overlay) motion-safe:transition-opacity motion-safe:duration-200 motion-safe:ease-out focus:outline-hidden data-closed:opacity-0'>
			{items.map(item => (
				<MenuItem key={item.label}>
					{item.href ? (
						<Link href={item.href} className={ITEM}>
							{item.label}
						</Link>
					) : (
						<button
							type='button'
							onClick={item.onSelect}
							className={classNames(
								ITEM,
								item.tone === 'danger' && 'text-danger data-focus:text-danger',
							)}>
							{item.label}
						</button>
					)}
				</MenuItem>
			))}
		</MenuItems>
	</Menu>
)
