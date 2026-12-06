declare namespace NodeJS {
	interface ProcessEnv {
		readonly NODE_ENV: 'development' | 'production' | 'test'
		readonly PORT?: string
		/** Where the NestJS backend listens. Server only. */
		readonly BACKEND_URL?: string
		/** Sent as `x-api-key` when the backend has API_KEY set. Server only. */
		readonly BACKEND_API_KEY?: string
		/** How many proxies add to X-Forwarded-For in front of this server. Server only. Required in production. */
		readonly TRUSTED_PROXY_HOPS?: string
	}
}
