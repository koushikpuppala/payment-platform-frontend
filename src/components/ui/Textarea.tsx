import { Textarea as HeadlessTextarea } from '@headlessui/react'
import { FIELD_CONTROL } from 'constants/styles'
import type { TextareaProps } from 'types/components'
import { classNames } from 'utils/classNames'

export const Textarea = ({ className, invalid, rows = 3, ...props }: TextareaProps) => (
	<HeadlessTextarea
		rows={rows}
		invalid={invalid}
		className={classNames(FIELD_CONTROL, className)}
		{...props}
	/>
)
