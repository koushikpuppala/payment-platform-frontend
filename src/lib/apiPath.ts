// An id that comes from the browser is checked before it goes into a request path. Without this an id such
// as `../users` would send the request to a different endpoint than the one the action is for.
const ID = /^[A-Za-z0-9_-]{1,64}$/

export const pathId = (id: string): string => {
	if (!ID.test(id)) throw new Error('Invalid record id.')

	return id
}
