import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react'
import type { AlertProps } from 'types/components'
import { classNames } from 'utils/classNames'

// Ink on its soft tint (a pair the contrast test covers) for all the text, and an icon, so colour is never alone.
const TONES = {
	info: { className: 'border-info/30 bg-info-soft text-info', icon: Info, role: 'status' },
	success: {
		className: 'border-success/30 bg-success-soft text-success',
		icon: CircleCheck,
		role: 'status',
	},
	warning: {
		className: 'border-warning/30 bg-warning-soft text-warning',
		icon: TriangleAlert,
		role: 'alert',
	},
	danger: {
		className: 'border-danger/30 bg-danger-soft text-danger',
		icon: CircleAlert,
		role: 'alert',
	},
} as const

/** A message about the page or the form. Warnings and errors are announced at once, the rest politely. */
export const Alert = ({ tone = 'info', title, children }: AlertProps) => {
	const { className, icon: Icon, role } = TONES[tone]

	return (
		<div
			role={role}
			className={classNames('flex items-start gap-3 rounded-lg border p-4 text-sm', className)}>
			<Icon aria-hidden='true' className='mt-0.5 size-4 shrink-0' />
			<div className='flex flex-col gap-1'>
				<p className='font-medium'>{title}</p>
				{children ? <div>{children}</div> : null}
			</div>
		</div>
	)
}
