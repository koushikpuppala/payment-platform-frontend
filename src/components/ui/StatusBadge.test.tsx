// covers: AC-5, AC-7
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { STATUS_TONES } from 'constants/status'
import { expectNoAxeViolations } from 'test/expectNoAxeViolations'
import type { StatusKind } from 'types/status'
import { statusLabel } from 'utils/statusLabel'
import { StatusBadge } from './StatusBadge'

const CASES = (Object.keys(STATUS_TONES) as StatusKind[]).flatMap(kind =>
	Object.entries(STATUS_TONES[kind]).map(([status, tone]) => ({ kind, status, tone })),
)

it('covers all 28 known statuses', () => {
	expect(CASES).toHaveLength(28)
})

it.each(CASES)(
	'shows $kind $status in the $tone tone with a visible label and an icon',
	({ kind, status, tone }) => {
		const { container } = render(<StatusBadge kind={kind} status={status} />)
		const badge = screen.getByText(statusLabel(status))

		expect(badge.className).toContain(tone === 'neutral' ? 'bg-muted' : `bg-${tone}-soft`)
		expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
	},
)

it('ignores letter case, and shows the label in sentence case', () => {
	render(<StatusBadge kind='payment' status='FAILED' />)

	expect(screen.getByText('Failed').className).toContain('bg-danger-soft')
})

it('draws a status it does not know neutral, with its raw text, and does not throw', () => {
	render(<StatusBadge kind='payment' status='chargeback' />)

	const badge = screen.getByText('chargeback')

	expect(badge.className).toContain('bg-muted')
	expect(badge.querySelector('svg')).not.toBeNull()
})

it('does not take a status of another kind', () => {
	// `healthy` is a gateway status, not a payment status.
	render(<StatusBadge kind='payment' status='healthy' />)

	expect(screen.getByText('healthy').className).toContain('bg-muted')
})

it('has no accessibility violations', async () => {
	render(
		<ul>
			{CASES.map(({ kind, status }) => (
				<li key={`${kind}-${status}`}>
					<StatusBadge kind={kind} status={status} />
				</li>
			))}
		</ul>,
	)

	await expectNoAxeViolations()
})

it.each(['constructor', '__proto__', 'toString', 'hasOwnProperty', 'valueOf'])(
	'draws the status %s neutral with its raw text, and does not throw',
	status => {
		render(<StatusBadge kind='payment' status={status} />)

		expect(screen.getByText(status).className).toContain('bg-muted')
	},
)
