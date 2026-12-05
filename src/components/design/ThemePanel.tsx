import type { ThemePanelProps } from 'types/components'
import { classNames } from 'utils/classNames'

/**
 * Gallery only: shows a subtree in a fixed colour mode, whatever the page theme is. It works
 * because the token blocks match `[data-theme]` on any element. Overlays opened inside it
 * (dialog, menu, tooltip, toast) are portalled to `body`, so they follow the live theme instead.
 */
export const ThemePanel = ({ theme, children, className }: ThemePanelProps) => (
	<div
		data-theme={theme}
		className={classNames(
			'rounded-lg border border-border bg-background p-4 text-foreground md:p-6',
			className,
		)}>
		{children}
	</div>
)
