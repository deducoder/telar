import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

function filesUnder(dir: string): string[] {
	if (!existsSync(dir)) return [];
	return readdirSync(dir).flatMap((name) => {
		const path = join(dir, name);
		return statSync(path).isDirectory() ? filesUnder(path) : [path];
	});
}

/** Files of `tokens/` that refer to something of `styles/`: tokens never uses styles. */
export function tokensUsingStyles(root: string): string[] {
	return filesUnder(join(root, 'tokens'))
		.filter((file) => /(^|[^\w-])styles\/|\.\.\/styles(?![\w-])/.test(readFileSync(file, 'utf8')))
		.map((file) => relative(root, file))
		.sort();
}
