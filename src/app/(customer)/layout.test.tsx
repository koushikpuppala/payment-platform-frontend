// covers: AC-8
import { render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { stubMatchMedia } from 'test/stubMatchMedia'
import CustomerLayout from './layout'

vi.mock('next/navigation', () => ({ usePathname: () => '/' }))

it('wraps its pages in the customer shell', () => {
	stubMatchMedia()
	render(
		<CustomerLayout>
			<h1>A page</h1>
		</CustomerLayout>,
	)

	expect(screen.getByRole('main').textContent).toBe('A page')
})
