// covers: AC-10, AC-11
import { isValidElement, Suspense } from 'react'
import { expect, it } from 'vitest'
import { TableDemo } from 'components/design/TableDemo'
import DesignTablePage from './page'

// TableDemo is an async server component, which the client test renderer cannot draw, so this
// checks how the page is put together. TableDemo has its own test.
it('wraps the demo in Suspense and hands it the search params promise unread', () => {
	const searchParams = Promise.resolve({})
	const page = DesignTablePage({ searchParams } as Parameters<typeof DesignTablePage>[0])

	expect(isValidElement(page)).toBe(true)
	expect(page.type).toBe(Suspense)

	const child = (page.props as { children: { type: unknown; props: { searchParams: unknown } } })
		.children

	expect(child.type).toBe(TableDemo)
	expect(child.props.searchParams).toBe(searchParams)
})

it('shows a loading word while it waits', () => {
	const page = DesignTablePage({ searchParams: Promise.resolve({}) } as Parameters<
		typeof DesignTablePage
	>[0])
	const fallback = (
		page.props as { fallback: { props: { children: { props: { label: string } } } } }
	).fallback

	expect(fallback.props.children.props.label).toBe('Loading the table')
})
