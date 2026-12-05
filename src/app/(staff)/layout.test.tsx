// covers: AC-8
import { render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { stubMatchMedia } from 'test/stubMatchMedia'
import StaffLayout from './layout'

vi.mock('next/navigation', () => ({ usePathname: () => '/' }))

it('wraps its pages in the staff shell', () => {
	stubMatchMedia()
	render(
		<StaffLayout>
			<h1>A page</h1>
		</StaffLayout>,
	)

	expect(screen.getByRole('main').textContent).toBe('A page')
})
