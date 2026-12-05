// Run with `node --import ./scripts/useTypescript6.mjs <script>`. Used only by `pnpm api:generate`.
//
// openapi-typescript reads the TypeScript compiler API, which TypeScript 7 no longer ships, and a package
// manager cannot give one package its own copy of a peer dependency. So the app stays on TypeScript 7
// and the generator alone is pointed at the `typescript-6` alias (spec 0003, task 3).
// Remove this file, the alias and the script flag once openapi-typescript supports TypeScript 7.
import { registerHooks } from 'node:module'

const typescript6 = import.meta.resolve('typescript-6')

registerHooks({
	resolve: (specifier, context, next) =>
		specifier === 'typescript' && context.parentURL?.includes('/openapi-typescript/')
			? next(typescript6, context)
			: next(specifier, context),
})
