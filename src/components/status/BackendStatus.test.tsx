import { render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { BackendStatus } from './BackendStatus'

const { getBackendHealth } = vi.hoisted(() => ({ getBackendHealth: vi.fn() }))

vi.mock('actions/health/getBackendHealth', () => ({ getBackendHealth }))

afterEach(() => getBackendHealth.mockReset())

it('shows each service as up when the backend is ready', async () => {
	getBackendHealth.mockResolvedValue({
		message: 'Service is ready.',
		result: { status: 'ok', checks: { database: true, redis: true } },
	})

	render(await BackendStatus())

	expect(screen.getAllByText('up')).toHaveLength(3)
})

it('shows the message when the backend is not ready or cannot be reached', async () => {
	getBackendHealth.mockResolvedValue({ message: 'Not ready: redis unavailable.', error: true })

	render(await BackendStatus())

	expect(screen.getByRole('alert').textContent).toContain('Not ready: redis unavailable.')
})
