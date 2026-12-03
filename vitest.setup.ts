import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Testing Library only cleans up on its own when test globals are on. Do it here so each test starts with an empty page.
afterEach(cleanup)
