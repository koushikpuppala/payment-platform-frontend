import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
	// Builds a self contained server in .next/standalone, which the Dockerfile copies.
	output: 'standalone',
	cacheComponents: true,
	partialPrefetching: true,
	// The reset and verify links carry a token in the address. Keep it out of the Referer header sent to any other site,
	// and out of the development request log (spec 0007 child 0002 AC-11).
	logging: { incomingRequests: { ignore: [/\/reset-password/, /\/verify-email/] } },
	async headers() {
		return ['/reset-password', '/verify-email'].map(source => ({
			source,
			headers: [{ key: 'Referrer-Policy', value: 'no-referrer' }],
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
