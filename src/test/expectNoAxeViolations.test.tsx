// covers: AC-5
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoAxeViolations } from './expectNoAxeViolations'

// The rule names are in the `actual` list of the assertion error, which is what the diff prints.
const violationsOf = async () => {
	try {
		await expectNoAxeViolations()
	} catch (error) {
		return (error as { actual: string[] }).actual
	}

	return []
}

describe('expectNoAxeViolations', () => {
	it('passes for markup with no accessibility problem', async () => {
		render(<button type='button'>Pay now</button>)

		await expect(expectNoAxeViolations()).resolves.toBeUndefined()
	})

	it('fails for a button with no name, and names the rule, so the gate in every component test can fail', async () => {
		render(<button type='button' />)

		const violations = await violationsOf()

		expect(violations).toHaveLength(1)
		expect(violations[0]).toContain('button-name')
	})

	it('fails for an image with no text alternative', async () => {
		document.body.innerHTML = '<img src="/x.png">'

		const violations = await violationsOf()

		expect(violations.some(violation => violation.startsWith('image-alt'))).toBe(true)
		document.body.innerHTML = ''
	})

	it('checks the whole body, so a portalled overlay is included', async () => {
		render(<p>page</p>)

		const portalled = document.createElement('div')

		portalled.innerHTML = '<button type="button"></button>'
		document.body.appendChild(portalled)

		try {
			expect((await violationsOf()).some(violation => violation.startsWith('button-name'))).toBe(
				true,
			)
		} finally {
			portalled.remove()
		}
	})

	it('does not fail for page level rules, because a component is drawn alone, not as a page', async () => {
		render(<section>no main landmark and no h1</section>)

		await expect(expectNoAxeViolations()).resolves.toBeUndefined()
	})
})
