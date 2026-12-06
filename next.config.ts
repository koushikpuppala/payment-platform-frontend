import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
	// Builds a self contained server in .next/standalone, which the Dockerfile copies.
	output: 'standalone',
	cacheComponents: true,
	partialPrefetching: true,
	// Every page behind sign in reads the session on each request (`requireUser`), so those pages cannot navigate
	// instantly, and the dev check logged "uncached data" for each of them. Only a segment that exports `instant` is
	// checked, so the warning stays useful for a page that is meant to be instant.
	experimental: { instantInsights: { validationLevel: 'manual-warning' } },
	// The reset and verify links carry a token in the address. Send it as the Referer to this site only (so the forms work without JavaScript, see `tokenFromReferer`), never to any other site,
	// and out of the development request log (spec 0007 child 0002 AC-11).
	logging: { incomingRequests: { ignore: [/\/reset-password/, /\/verify-email/] } },
	async headers() {
		return ['/reset-password', '/verify-email'].map(source => ({
			source,
			headers: [{ key: 'Referrer-Policy', value: 'same-origin' }],
		}))
	},
	turbopack: {
		rules: {
			'*.css': {
				loaders: ['@tailwindcss/turbopack'],
				as: '*.css',
			},
		},
	},
}

export default nextConfig
