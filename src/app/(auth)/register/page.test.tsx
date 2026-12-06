// covers: spec 0005 AC-20 (the register form works without JavaScript, so nothing hides it behind Suspense)
import type { ReactElement } from 'react'
import { Suspense } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { RedirectSignedIn } from 'components/auth/RedirectSignedIn'
import { RegisterForm } from 'components/auth/RegisterForm'
import RegisterPage from './page'

vi.mock('actions/auth/getCurrentUser', () => ({ getCurrentUser: async () => null }))
vi.mock('next/navigation', () => ({ redirect: vi.fn() }))

type Node = ReactElement<{ children?: unknown; fallback?: unknown }>

// Every element in the tree, with the Suspense boundaries above it.
const walk = (
	node: unknown,
	inside: boolean,
	found: { type: unknown; inside: boolean; fallback?: unknown }[],
) => {
	if (!node || typeof node !== 'object') return found

	const element = node as Node

	if (Array.isArray(node)) for (const child of node) walk(child, inside, found)
	else {
		found.push({ type: element.type, inside, fallback: element.props?.fallback })
		walk(element.props?.children, inside || element.type === Suspense, found)
	}

	return found
}

describe('the register page', () => {
	const found = walk(RegisterPage(), false, [])

	it('draws the form outside any Suspense boundary, which is why it needs no JavaScript to appear', () => {
		const form = found.find(entry => entry.type === RegisterForm)

		expect(form).toBeDefined()
		expect(form?.inside).toBe(false)
	})

	it('puts the signed in redirect behind a boundary with no fallback, so it never delays or covers the form', () => {
		const redirect = found.find(entry => entry.type === RedirectSignedIn)
		const boundary = found.find(entry => entry.type === Suspense)

		expect(redirect?.inside).toBe(true)
		expect(boundary?.fallback).toBeNull()
	})
})
