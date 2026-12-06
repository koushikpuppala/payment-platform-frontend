// covers: AC-8
import { render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { stubMatchMedia } from 'test/stubMatchMedia'
import CustomerLayout from './layout'

vi.mock('next/navigation', () => ({ usePathname: () => '/' }))
// The real user menu is an async server component that reads the session. Its own test covers it. Here it is a
// stand in, so the test can see that the layout puts it in the right place.
vi.mock('components/auth/UserMenu', () => ({ UserMenu: () => <p>The user menu</p> }))

it('wraps its pages in the customer shell', () => {
	stubMatchMedia()
	render(
		<CustomerLayout>
			<h1>A page</h1>
		</CustomerLayout>,
	)

	// The pages sit inside the main area of the shell. The layout checks no one: that is `requireUser()` in each page.
	expect(screen.getByRole('main').textContent).toBe('A page')
	// The shell shows the user menu in its top bar, handed over as a slot.
	expect(screen.getByRole('banner').textContent).toContain('The user menu')
})
