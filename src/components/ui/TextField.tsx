'use client'

import { Description, Field, Label } from '@headlessui/react'
import { FieldError } from 'components/ui/FieldError'
import { Input } from 'components/ui/Input'
import { Textarea } from 'components/ui/Textarea'
import { FIELD_HINT, FIELD_LABEL } from 'constants/styles'
import type { TextFieldProps } from 'types/components'

/**
 * A label, an input (or textarea), optional help text and the error under it. Headless UI's `Field`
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
}: TextFieldProps) => (
	<Field disabled={disabled} className='flex flex-col gap-1'>
		<Label className={FIELD_LABEL}>{label}</Label>
		{description ? <Description className={FIELD_HINT}>{description}</Description> : null}
		{multiline ? (
			<Textarea
				name={name}
				value={value}
				invalid={Boolean(error)}
				onChange={event => onChange(event.target.value)}
			/>
		) : (
			<Input
				name={name}
				type={type}
				value={value}
				invalid={Boolean(error)}
				onChange={event => onChange(event.target.value)}
			/>
		)}
		{error ? <FieldError>{error}</FieldError> : null}
	</Field>
)
