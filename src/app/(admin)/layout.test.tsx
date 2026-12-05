// covers: AC-8
import { render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { stubMatchMedia } from 'test/stubMatchMedia'
import AdminLayout from './layout'

vi.mock('next/navigation', () => ({ usePathname: () => '/' }))

it('wraps its pages in the admin shell', () => {
	stubMatchMedia()
	render(
		<AdminLayout>
			<h1>A page</h1>
		</AdminLayout>,
	)

	expect(screen.getByRole('main').textContent).toBe('A page')
})
