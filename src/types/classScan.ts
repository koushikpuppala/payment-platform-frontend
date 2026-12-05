export type ClassToken = {
	/** File the token was found in, relative to the repo root. */
	file: string
	/** The token as written, for example `md:p-5`. */
	raw: string
	/** The variant chain in order, for example `['md']`. Empty when there is none. */
	variants: string[]
	/** The token without variants and without a leading `-`, for example `p-5`. */
	base: string
}
