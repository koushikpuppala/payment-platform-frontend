import { Description } from '@headlessui/react'
import { CircleAlert } from 'lucide-react'
import type { FieldErrorProps } from 'types/components'

/** An error under a field, tied to the control with `aria-describedby`. The icon means colour is not alone. */
export const FieldError = ({ children }: FieldErrorProps) => (
	<Description className='flex items-start gap-1 text-sm text-danger'>
		<CircleAlert aria-hidden='true' className='mt-0.5 size-4 shrink-0' />
		<span>{children}</span>
	</Description>
)
