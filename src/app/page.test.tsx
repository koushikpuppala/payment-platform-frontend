import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import Home from './page'

it('renders the heading and a link to the example', () => {
	render(<Home />)

	expect(screen.getByRole('heading', { name: 'Next.js Template' })).toBeTruthy()
	expect(screen.getByRole('link', { name: 'Open the Notes example' }).getAttribute('href')).toBe(
		'/notes',
	)
})
