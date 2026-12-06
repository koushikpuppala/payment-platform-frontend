'use client'

import { Description, Field, Label } from '@headlessui/react'
import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { FieldError } from 'components/ui/FieldError'
import { Input } from 'components/ui/Input'
import { Textarea } from 'components/ui/Textarea'
import { FIELD_HINT, FIELD_LABEL, FOCUS_RING } from 'constants/styles'
import type { TextFieldProps } from 'types/components'
import { classNames } from 'utils/classNames'

/**
 * A label, an input (or textarea), optional help text and the error under it. A password field also gets a button
 * that shows or hides what was typed (`aria-pressed`, with a fixed label), so a long password can be checked. Headless UI's `Field`
 * gives each one its own id, so two fields with the same name on a page never share a label, and
 * ties the help text and the error to the control for screen readers.
 */
export const TextField = ({
	label,
	name,
	type,
	value,
	onChange,
	error,
	description,
	multiline,
	disabled,
	autoComplete,
	inputMode,
}: TextFieldProps) => {
	const [revealed, setRevealed] = useState(false)
	const isPassword = type === 'password' && !multiline

	return (
		<Field disabled={disabled} className='flex flex-col gap-1'>
			<Label className={FIELD_LABEL}>{label}</Label>
			{description ? <Description className={FIELD_HINT}>{description}</Description> : null}
			{multiline ? (
				<Textarea
					name={name}
					value={value}
					autoComplete={autoComplete}
					inputMode={inputMode}
					invalid={Boolean(error)}
					onChange={event => onChange(event.target.value)}
				/>
			) : (
				<div className='relative'>
					<Input
						name={name}
						type={isPassword && revealed ? 'text' : type}
						value={value}
						autoComplete={autoComplete}
						inputMode={inputMode}
						invalid={Boolean(error)}
						className={isPassword ? 'pr-12' : undefined}
						onChange={event => onChange(event.target.value)}
					/>
					{isPassword ? (
						<button
							type='button'
							aria-label='Show password'
							aria-pressed={revealed}
							disabled={disabled}
							onClick={() => setRevealed(current => !current)}
							className={classNames(
								'absolute inset-y-0 right-0 flex items-center rounded-md px-3 text-muted-foreground',
								'hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50',
								FOCUS_RING,
							)}>
							{revealed ? (
								<EyeOff aria-hidden='true' className='size-4' />
							) : (
								<Eye aria-hidden='true' className='size-4' />
							)}
						</button>
					) : null}
				</div>
			)}
			{error ? <FieldError>{error}</FieldError> : null}
		</Field>
	)
}
