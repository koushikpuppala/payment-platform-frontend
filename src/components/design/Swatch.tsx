'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import type { SwatchProps } from 'types/components'
import { classNames } from 'utils/classNames'

// `rgb(15, 23, 42)` to `#0F172A`
const toHex = (rgb: string) => {
	const parts = rgb.match(/\d+/g)

	if (!parts || parts.length < 3) return rgb

	return `#${parts
		.slice(0, 3)
		.map(part => Number(part).toString(16).padStart(2, '0'))
		.join('')
		.toUpperCase()}`
}

/** One colour token. The value shown is read from the browser, never typed in, so it is what is really drawn. */
export const Swatch = ({ token, role, className }: SwatchProps) => {
	const box = useRef<HTMLDivElement>(null)
	const [value, setValue] = useState('')

	useLayoutEffect(() => {
		if (box.current) setValue(toHex(getComputedStyle(box.current).backgroundColor))
	}, [])

	return (
		<li className='flex items-center gap-3'>
			<div
				ref={box}
				aria-hidden='true'
				className={classNames('size-10 shrink-0 rounded-md border border-border', className)}
			/>
			<div className='flex min-w-0 flex-col'>
				<span className='truncate font-mono text-xs font-medium'>
					{token} <span className='text-muted-foreground'>{value}</span>
				</span>
				<span className='truncate text-xs text-muted-foreground'>{role}</span>
			</div>
		</li>
	)
}
