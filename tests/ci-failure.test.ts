import { expect, test } from 'vitest'

test('deliberately fails to verify CI failure reporting', () => {
  expect(true).toBe(false)
})
