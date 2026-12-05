// covers: AC-11
import { isValidElement, Suspense } from 'react'
import { expect, it } from 'vitest'
import { ComponentSheet } from 'components/design/ComponentSheet'
import DesignPage from './page'

// ComponentSheet is an async server component, so this checks how the page is put together.
it('wraps the sheet in Suspense and hands it the search params promise unread', () => {
	const searchParams = Promise.resolve({})
	const page = DesignPage({ searchParams } as Parameters<typeof DesignPage>[0])

	expect(isValidElement(page)).toBe(true)
	expect(page.type).toBe(Suspense)

	const child = (page.props as { children: { type: unknown; props: { searchParams: unknown } } })
		.children

	expect(child.type).toBe(ComponentSheet)
	expect(child.props.searchParams).toBe(searchParams)
})
