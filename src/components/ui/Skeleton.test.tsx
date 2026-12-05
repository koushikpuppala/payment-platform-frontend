// covers: AC-5, AC-16
import { render } from '@testing-library/react'
import { expect, it } from 'vitest'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import { Skeleton } from './Skeleton'

it('is hidden from assistive tech, because it is decoration', () => {
	const { container } = render(<Skeleton className='h-4 w-32' />)

	expect(container.firstElementChild?.getAttribute('aria-hidden')).toBe('true')
})

it('pulses only when motion is allowed, and stays still otherwise', () => {
	const { container } = render(<Skeleton />)
	const classes = (container.firstElementChild?.className ?? '').split(' ')

	expect(classes).toContain('motion-safe:animate-pulse')
	expect(classes).not.toContain('animate-pulse')
})

it('takes its size from the caller and its colour from the muted token', () => {
	const { container } = render(<Skeleton className='h-4 w-32' />)
	const classes = (container.firstElementChild?.className ?? '').split(' ')

	expect(classes).toContain('bg-muted')
	expect(classes).toContain('h-4')
	expect(classes).toContain('w-32')
})

it('has no accessibility violations', async () => {
	render(
		<div aria-busy='true'>
			<Skeleton className='h-4 w-32' />
		</div>,
	)

	await expectNoAxeViolations()
})
