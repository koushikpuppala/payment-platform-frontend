// covers: spec 0005 AC-18 (the renewed token reaches the page in the same request)
import { expect, it } from 'vitest'
import { withCookies } from './cookieHeader'

it('replaces a cookie that is there and keeps the others', () => {
	expect(withCookies('a=1; pp_access=old; b=2', { pp_access: 'new' })).toBe(
		'a=1; b=2; pp_access=new',
	)
})

it('adds a cookie that is missing', () => {
	expect(withCookies('a=1', { pp_access: 'new' })).toBe('a=1; pp_access=new')
	expect(withCookies(null, { pp_access: 'new' })).toBe('pp_access=new')
	expect(withCookies('', { pp_access: 'new', pp_refresh: 'r' })).toBe('pp_access=new; pp_refresh=r')
})

it('removes cookies by name', () => {
	expect(withCookies('a=1; pp_access=x; pp_refresh=y', {}, ['pp_access', 'pp_refresh'])).toBe('a=1')
	expect(withCookies(null, {}, ['pp_access'])).toBe('')
})

it('does not confuse a cookie with a longer name that starts the same way', () => {
	expect(withCookies('pp_access_extra=1; pp_access=old', { pp_access: 'new' })).toBe(
		'pp_access_extra=1; pp_access=new',
	)
})

it('keeps a value that contains an equals sign', () => {
	expect(withCookies('token=a=b==; c=3', { x: '1' })).toBe('token=a=b==; c=3; x=1')
})
