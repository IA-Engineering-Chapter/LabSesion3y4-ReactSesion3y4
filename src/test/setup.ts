import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Keep DOM assertions isolated between component tests.
afterEach(() => cleanup())
