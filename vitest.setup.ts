import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// `server-only` throws on purpose outside a server build. Tests run the server code directly, so let it through.
vi.mock('server-only', () => ({}))

// Testing Library only cleans up on its own when test globals are on. Do it here so each test starts with an empty page.
afterEach(cleanup)
