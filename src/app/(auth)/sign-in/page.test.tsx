// covers: spec 0005 AC-20 (the sign in form works without JavaScript: the static fallback is the form itself)
import type { ReactElement } from 'react'
import { Suspense } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { SignInForm } from 'components/auth/SignInForm'
import SignInPage from './page'

vi.mock('actions/auth/getCurrentUser', () => ({ getCurrentUser: async () => null }))
vi.mock('next/navigation', () => ({ redirect: vi.fn() }))

// The page is a plain component that returns a tree: walk it for the boundaries, without rendering async parts.
const suspenseBoundaries = (node: unknown): ReactElement<{ fallback: ReactElement }>[] => {
	if (!node || typeof node !== 'object') return []

	const element = node as ReactElement<{ children?: unknown; fallback?: ReactElement }>
	const own = element.type === Suspense ? [element as ReactElement<{ fallback: ReactElement }>] : []
	const children = element.props?.children

	return [...own, ...(Array.isArray(children) ? children : [children]).flatMap(suspenseBoundaries)]
}

describe('the sign in page', () => {
	const page = SignInPage({ searchParams: Promise.resolve({}) } as never)
	const boundaries = suspenseBoundaries(page)

	it('has a boundary whose fallback is the whole sign in form, not a spinner', () => {
		const formFallbacks = boundaries.filter(
			boundary => boundary.props.fallback?.type === SignInForm,
		)

		expect(formFallbacks).toHaveLength(1)
		expect(formFallbacks[0]?.props.fallback.props).toEqual({ next: '', suspended: false })
	})

	it('has no boundary that leaves visitors with only a loading message', () => {
		for (const { props } of boundaries) expect(props.fallback?.type).not.toBe('span')
		expect(
			JSON.stringify(boundaries.map(boundary => boundary.props.fallback?.props ?? null)),
		).not.toContain('Loading the sign in form')
	})
})
