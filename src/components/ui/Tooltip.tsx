'use client'

import { cloneElement, useEffect, useId, useState } from 'react'
import type { TooltipProps } from 'types/components'

/**
 * A short hint for a control. Headless UI has no tooltip, so this one is ours. It opens on hover
 * and on keyboard focus, closes on Escape (even while the pointer rests on it) and is tied to its
 * control with `aria-describedby`. Never put the only copy of important text in here.
 */
export const Tooltip = ({ content, children }: TooltipProps) => {
	const id = useId()
	const [open, setOpen] = useState(false)

	useEffect(() => {
		if (!open) return

		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') setOpen(false)
		}

		document.addEventListener('keydown', onKeyDown)

		return () => document.removeEventListener('keydown', onKeyDown)
	}, [open])

	// Keep what the control already points to, and add the tooltip while it is open.
	const describedBy =
		[children.props['aria-describedby'], open ? id : undefined].filter(Boolean).join(' ') ||
		undefined

	return (
		// biome-ignore lint/a11y/noStaticElementInteractions: the wrapper only listens to events that bubble up from the focusable control inside it
		<span
			className='relative inline-flex'
			onMouseEnter={() => setOpen(true)}
			onMouseLeave={() => setOpen(false)}
			onFocus={() => setOpen(true)}
			onBlur={() => setOpen(false)}>
			{cloneElement(children, { 'aria-describedby': describedBy })}
			{open ? (
				// The space above the control is padding inside this frame, not a margin outside it, so the
				// pointer never crosses a gap on its way to the tooltip (WCAG 1.4.13).
				<span className='absolute bottom-full left-1/2 z-50 -translate-x-1/2 pb-2'>
					<span
						id={id}
						role='tooltip'
						className='block w-max max-w-64 rounded-md border border-border bg-overlay px-3 py-1.5 text-xs text-foreground shadow-(--shadow-overlay)'>
						{content}
					</span>
				</span>
			) : null}
		</span>
	)
}
