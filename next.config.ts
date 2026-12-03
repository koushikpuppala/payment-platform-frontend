import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
	// Builds a self contained server in .next/standalone, which the Dockerfile copies.
	output: 'standalone',
	cacheComponents: true,
	partialPrefetching: true,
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
