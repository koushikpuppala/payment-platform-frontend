'use client'

import { Radio, RadioGroup } from '@headlessui/react'
import { Monitor, Moon, Sun } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import { FOCUS_RING } from 'constants/styles'
import {
	getServerThemeSnapshot,
	getThemeSnapshot,
	isThemePreference,
	subscribeTheme,
	writeThemePreference,
} from 'lib/theme'
import { classNames } from 'utils/classNames'

const OPTIONS = [
	{ value: 'light', label: 'Light', icon: Sun },
	{ value: 'dark', label: 'Dark', icon: Moon },
	{ value: 'system', label: 'System', icon: Monitor },
] as const

// Matches no option, so on the server and in the first client frame nothing is selected.
const NO_SELECTION = ''

/**
 * Light, Dark or System, as a segmented control. The server cannot know the choice, so nothing is
 * selected until the page has hydrated: the first frame never shows a wrong option. It reads and
 * writes the theme itself, so a server layout can place it with no props. No `name` prop, because
 * that would render hidden inputs.
 */
export const ThemeToggle = () => {
	const preference = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getServerThemeSnapshot)

	return (
		<RadioGroup
			value={preference ?? NO_SELECTION}
			onChange={value => {
				if (isThemePreference(value)) writeThemePreference(value)
			}}
			aria-label='Colour theme'
			className='inline-flex items-center gap-0.5 rounded-lg border border-border bg-muted p-0.5'>
			{OPTIONS.map(({ value, label, icon: Icon }) => (
				<Radio
					key={value}
					value={value}
					className={classNames(
						'flex size-(--control-h) cursor-pointer items-center justify-center rounded-md text-muted-foreground',
						'motion-safe:transition-colors hover:text-foreground',
						'data-checked:bg-accent data-checked:text-accent-foreground',
						FOCUS_RING,
					)}>
					<Icon aria-hidden='true' className='size-4' />
					<span className='sr-only'>{label}</span>
				</Radio>
			))}
		</RadioGroup>
	)
}
