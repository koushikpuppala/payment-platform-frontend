'use client'

import { useId } from 'react'
import type { TextFieldProps } from 'types/components'
import { classNames } from 'utils/classNames'

const INPUT =
	'w-full rounded-md border bg-transparent px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-foreground disabled:opacity-50'

/** A label, an input (or textarea) and the error under it, wired together for screen readers. */
export const TextField = ({
	label,
	name,
	value,
	onChange,
	error,
	multiline,
	disabled,
}: TextFieldProps) => {
	// A unique id per field, so two forms on one page (new note and edit note) never share one.
	const id = useId()
	const common = {
		id,
		name,
		value,
		disabled,
		'aria-invalid': Boolean(error),
		'aria-describedby': error ? `${id}-error` : undefined,
		className: classNames(INPUT, error ? 'border-red-600' : 'border-foreground/30'),
	}

	return (
		<div className='flex flex-col gap-1'>
			<label htmlFor={id} className='text-sm font-medium'>
				{label}
			</label>
			{multiline ? (
				<textarea rows={3} onChange={event => onChange(event.target.value)} {...common} />
			) : (
				<input type='text' onChange={event => onChange(event.target.value)} {...common} />
			)}
			{error ? (
				<p id={`${id}-error`} className='text-sm text-red-600'>
					{error}
				</p>
			) : null}
		</div>
	)
}
