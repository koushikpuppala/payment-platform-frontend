import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// `server-only` throws on purpose outside a server build. Tests run the server code directly, so let it through.
vi.mock('server-only', () => ({}))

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

Element.prototype.getAnimations ??= () => []
