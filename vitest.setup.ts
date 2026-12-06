import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// `server-only` throws on purpose outside a server build. Tests run the server code directly, so let it through.
vi.mock('server-only', () => ({}))

// `connection()` waits for a real request, and there is none in a test. Everything else in `next/server` is real.
vi.mock('next/server', async importOriginal => ({
	...(await importOriginal<typeof import('next/server')>()),
	connection: async () => undefined,
}))

// Testing Library only cleans up on its own when test globals are on. Do it here so each test starts with an empty page.
afterEach(cleanup)

// jsdom has no ResizeObserver or getAnimations, and Headless UI calls both.
// `matchMedia` is left out on purpose: theme tests stub it per case (matches, addEventListener,
// removeEventListener and addListener), so a missing one stays testable.
globalThis.ResizeObserver ??= class {
	observe() {}
	unobserve() {}
	disconnect() {}
}

// A test that asks for `@vitest-environment node` (the proxy) has no DOM, so there is nothing to patch.
if (typeof Element !== 'undefined') Element.prototype.getAnimations ??= () => []
