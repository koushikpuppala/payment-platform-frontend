// covers: AC-8
import { render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { stubMatchMedia } from 'test/stubMatchMedia'
import AuthLayout from './layout'

vi.mock('next/navigation', () => ({ usePathname: () => '/' }))

it('wraps its pages in the auth shell', () => {
	stubMatchMedia()
	render(
		<AuthLayout>
			<h1>A page</h1>
		</AuthLayout>,
	)

	expect(screen.getByRole('main').textContent).toBe('A page')
})
