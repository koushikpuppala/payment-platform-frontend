import { Circle, CircleCheck, CircleX, Clock, Info } from 'lucide-react'
import type { BadgeProps } from 'types/components'
import type { Tone, ToneStyle } from 'types/status'
import { classNames } from 'utils/classNames'

// A soft well, an ink label and one icon per tone. The label is always visible, in both modes.
const TONES = {
	neutral: { className: 'bg-muted text-muted-foreground', icon: Circle },
	info: { className: 'bg-info-soft text-info', icon: Info },
	success: { className: 'bg-success-soft text-success', icon: CircleCheck },
	warning: { className: 'bg-warning-soft text-warning', icon: Clock },
	danger: { className: 'bg-danger-soft text-danger', icon: CircleX },
} as const satisfies Record<Tone, ToneStyle>

export const Badge = ({ tone = 'neutral', children }: BadgeProps) => {
	const { className, icon: Icon } = TONES[tone]

	return (
		<span
			className={classNames(
				'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap',
				className,
			)}>
			<Icon aria-hidden='true' className='size-3 shrink-0' />
			{children}
		</span>
	)
}
