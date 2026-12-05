// covers: AC-11
import { render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import DesignLayout from './layout'

// The real notFound() throws a special error that Next turns into a 404 page.
vi.mock('next/navigation', () => ({
	notFound: vi.fn(() => {
		throw new Error('NEXT_HTTP_ERROR_FALLBACK;404')
	}),
}))

afterEach(() => {
	vi.unstubAllEnvs()
})

it('shows the gallery in development', () => {
	vi.stubEnv('NODE_ENV', 'development')

	render(
		<DesignLayout>
			<p>gallery</p>
		</DesignLayout>,
	)

	expect(screen.getByText('gallery')).toBeTruthy()
})

it('shows the gallery under test', () => {
	vi.stubEnv('NODE_ENV', 'test')

	render(
		<DesignLayout>
			<p>gallery</p>
		</DesignLayout>,
	)

	expect(screen.getByText('gallery')).toBeTruthy()
})

it('calls notFound() in a production build', async () => {
	vi.stubEnv('NODE_ENV', 'production')

	const { notFound } = await import('next/navigation')

	expect(() =>
		render(
			<DesignLayout>
				<p>gallery</p>
			</DesignLayout>,
		),
	).toThrow('404')
	expect(notFound).toHaveBeenCalled()
	expect(screen.queryByText('gallery')).toBeNull()
})
