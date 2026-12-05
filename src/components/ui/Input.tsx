import { Input as HeadlessInput } from '@headlessui/react'
import { FIELD_CONTROL } from 'constants/styles'
import type { InputProps } from 'types/components'
import { classNames } from 'utils/classNames'

/** A text input. Put it inside a Headless UI `Field` (or use `TextField`) so it gets its label. */
export const Input = ({ className, invalid, type = 'text', ...props }: InputProps) => (
	<HeadlessInput
		type={type}
		invalid={invalid}
		className={classNames(FIELD_CONTROL, 'h-(--control-h)', className)}
		{...props}
	/>
)
