import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import ts from 'typescript-6'
import type { ClassToken } from 'types/classScan'

const SRC = join(process.cwd(), 'src')

// Files the three scan tests skip: tests and the generated API types.
const isScanned = (path: string) =>
	/\.tsx?$/.test(path) && !/\.test\./.test(path) && !path.endsWith('openapi.generated.ts')

const listFiles = (dir: string): string[] =>
	readdirSync(dir).flatMap(name => {
		const path = join(dir, name)

		return statSync(path).isDirectory() ? listFiles(path) : [path]
	})

/** Splits `md:data-closed:p-5` into its variants and its base, ignoring colons inside [] or (). */
export const splitToken = (raw: string): ClassToken => {
	const parts: string[] = []
	let depth = 0
	let start = 0

	for (let index = 0; index < raw.length; index++) {
		const char = raw[index]

		if (char === '[' || char === '(') depth++
		else if (char === ']' || char === ')') depth--
		else if (char === ':' && depth === 0) {
			parts.push(raw.slice(start, index))
			start = index + 1
		}
	}

	const base = raw.slice(start).replace(/^-/, '')

	return { file: '', raw, variants: parts, base }
}

/** Every string and template literal piece in a source text, comments left out. */
export const collectStrings = (source: string): string[] => {
	const found: string[] = []
	const file = ts.createSourceFile(
		'scan.tsx',
		source,
		ts.ScriptTarget.Latest,
		true,
		ts.ScriptKind.TSX,
	)

	const visit = (node: ts.Node) => {
		if (
			ts.isStringLiteral(node) ||
			ts.isNoSubstitutionTemplateLiteral(node) ||
			ts.isTemplateHead(node) ||
			ts.isTemplateMiddle(node) ||
			ts.isTemplateTail(node)
		) {
			found.push(node.text)
		}

		ts.forEachChild(node, visit)
	}

	visit(file)

	return found
}

/** Tokens of one string: split on whitespace, drop the empty ones. */
export const tokensOf = (text: string, file = ''): ClassToken[] =>
	text
		.split(/\s+/)
		.filter(Boolean)
		.map(raw => ({ ...splitToken(raw), file }))

/** Every token of every scanned source file under `src`. */
export const collectClassTokens = (): ClassToken[] =>
	listFiles(SRC)
		.filter(isScanned)
		.flatMap(path => {
			const file = relative(process.cwd(), path)

			return collectStrings(readFileSync(path, 'utf8')).flatMap(text => tokensOf(text, file))
		})

/**
 * A class name built by interpolation (`p-${n}`) is invisible to Tailwind and to the scans.
 * It shows up as a piece of a template that ends in `prefix-` right before a `${`.
 */
export const collectInterpolatedFragments = (): string[] =>
	listFiles(SRC)
		.filter(isScanned)
		.flatMap(path => {
			const source = readFileSync(path, 'utf8')
			const file = ts.createSourceFile(
				'scan.tsx',
				source,
				ts.ScriptTarget.Latest,
				true,
				ts.ScriptKind.TSX,
			)
			const bad: string[] = []

			const visit = (node: ts.Node) => {
				if (ts.isTemplateHead(node) || ts.isTemplateMiddle(node)) {
					const last = node.text.split(/\s+/).pop() ?? ''

					if (/^[a-z][a-z0-9:-]*[-:]$/i.test(last))
						bad.push(`${relative(process.cwd(), path)}: ${last}\${…}`)
				}

				ts.forEachChild(node, visit)
			}

			visit(file)

			return bad
		})
