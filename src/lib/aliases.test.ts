import { describe, expect, test } from 'vitest'
import { normalizeAliasPath, resolveAliasRedirect } from './aliases'

describe('aliases', () => {
  test('strips trailing slash for lookup', () => {
    expect(normalizeAliasPath('/is/a-flight/')).toBe('/is/a-flight')
    expect(normalizeAliasPath('/')).toBe('/')
  })

  test('redirects flight aliases to /are/planes/', () => {
    expect(resolveAliasRedirect('/is/a-flight')).toBe('/are/planes/')
    expect(resolveAliasRedirect('/is/a-flight/')).toBe('/are/planes/')
    expect(resolveAliasRedirect('/is/a-plane')).toBe('/are/planes/')
    expect(resolveAliasRedirect('/are/flights')).toBe('/are/planes/')
    expect(resolveAliasRedirect('/flights')).toBe('/are/planes/')
    expect(resolveAliasRedirect('/flights/foo')).toBe('/are/planes/foo')
  })

  test('preserves query string on flight aliases', () => {
    expect(resolveAliasRedirect('/is/a-flight/', '?from=JFK&to=CDG')).toBe(
      '/are/planes/?from=JFK&to=CDG',
    )
  })

  test('hamburgers alias sets type and keeps other params', () => {
    expect(resolveAliasRedirect('/are/hamburgers')).toBe('/is/meat/?type=hamburgers')
    expect(resolveAliasRedirect('/are/hamburgers/', '?n=2')).toBe(
      '/is/meat/?type=hamburgers&n=2',
    )
  })

  test('unknown paths return null', () => {
    expect(resolveAliasRedirect('/are/planes/')).toBeNull()
    expect(resolveAliasRedirect('/')).toBeNull()
  })
})
