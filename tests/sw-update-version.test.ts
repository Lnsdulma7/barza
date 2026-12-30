import { describe, expect, it } from 'vitest'
import { isNewerVersion } from '../src/ui/sw-update'

describe('isNewerVersion', () => {
  it('compare les numéros de version', () => {
    expect(isNewerVersion('0.310.0', '0.309.0')).toBe(true)
    expect(isNewerVersion('0.309.0', '0.309.0')).toBe(false)
    expect(isNewerVersion('0.99.0', '0.309.0')).toBe(false)
    expect(isNewerVersion('1.0.0', '0.309.9')).toBe(true)
  })
})
