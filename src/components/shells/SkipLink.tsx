import { FOCUS_RING } from 'constants/styles'
import { classNames } from 'utils/classNames'

export const MAIN_ID = 'main'

/** The first thing a keyboard user reaches: a way past the navigation. Hidden until it has focus. */
export const SkipLink = () => (
	<a
		href={`#${MAIN_ID}`}
		className={classNames(
			'sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-card focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground focus:shadow-(--shadow-overlay)',
			FOCUS_RING,
		)}>
		Skip to content
	</a>
)
