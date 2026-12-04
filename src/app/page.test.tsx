import { render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import Home from './page'

// The status panel is an async server component that calls the backend; it has its own test.
vi.mock('components/status/BackendStatus', () => ({ BackendStatus: () => <p>status</p> }))

it('renders the heading and the status section', () => {
	render(<Home />)

	expect(screen.getByRole('heading', { name: 'Payment Platform' })).toBeTruthy()
	expect(screen.getByRole('heading', { name: 'System status' })).toBeTruthy()
})
