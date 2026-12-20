/**
 * What a file of the manual declares in its `<script module>` as `export const <name> = { ... };`, read from its source as text.
 * Importing the file instead would load everything it draws, and the manual reads the facts of every page and every piece to build
 * its menu and its boards: hundreds of requests on each address, which a tab that opens page after page cannot keep up with.
 */
export function declared<T>(source: string, name: string, file: string): T {
	const block = source.match(/<script[^>]*\bmodule\b[^>]*>([\s\S]*?)<\/script>/)?.[1];
	const start = `export const ${name} = `;
	const at = block?.indexOf(start) ?? -1;
	if (!block || at < 0) throw new Error(`${file} does not declare \`${name}\` in its module script`);
	return literal<T>(block.slice(at + start.length));
}

/** The value of the literal a source ends with. */
export const literal = <T>(code: string): T => new Function(`return ${code.trim().replace(/;$/, '')}`)() as T;
