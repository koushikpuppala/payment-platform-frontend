// covers: AC-11
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { ThemePanel } from './ThemePanel'

it.each(['light', 'dark'] as const)(
	'shows its children in the %s mode, whatever the page is',
	theme => {
		render(
			<ThemePanel theme={theme}>
				<p>inside</p>
			</ThemePanel>,
		)

		expect(screen.getByText('inside').parentElement?.getAttribute('data-theme')).toBe(theme)
	},
)

it('sits on the background token with its own text colour, a hairline border and the larger radius', () => {
	render(
		<ThemePanel theme='dark'>
			<p>inside</p>
		</ThemePanel>,
	)

	const classes = (screen.getByText('inside').parentElement?.className ?? '').split(' ')

	for (const name of [
		'bg-background',
		'text-foreground',
		'border',
		'border-border',
		'rounded-lg',
	]) {
		expect(classes).toContain(name)
	}
})

it('lets the caller change what it likes, and a later class wins', () => {
	render(
		<ThemePanel theme='light' className='rounded-none border-0'>
			<p>inside</p>
		</ThemePanel>,
	)

	const classes = (screen.getByText('inside').parentElement?.className ?? '').split(' ')

	expect(classes).toContain('rounded-none')
	expect(classes).not.toContain('rounded-lg')
	expect(classes).not.toContain('border')
})
