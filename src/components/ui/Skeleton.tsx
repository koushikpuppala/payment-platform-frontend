import type { SkeletonProps } from 'types/components'
import { classNames } from 'utils/classNames'

/**
 * A grey block that stands in for content that is loading. It pulses only when motion is allowed,
 * and stays still otherwise. It is decoration: put a visible or screen reader only "Loading" text
 * (a `Spinner`, or `aria-busy` on the region) next to it so the state is not only visual.
 */
export const Skeleton = ({ className }: SkeletonProps) => (
	<div
		aria-hidden='true'
		className={classNames('rounded-md bg-muted motion-safe:animate-pulse', className)}
	/>
)
