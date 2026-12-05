import { cn } from './cn'

describe('cn', () => {
  it('joins truthy parts and skips falsy ones', () => {
    expect(cn('a', false, 'b', null, undefined, 'c')).toBe('a b c')
  })
})
