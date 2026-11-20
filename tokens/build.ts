import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildTokensCss } from './css.ts';
import { assertLightAndDark } from './validate.ts';

/** Reads `tokens/tokens.json` of the repository at `root` and writes `dist/tokens.css`. */
export function writeTokensCss(root: string): void {
	const tokens = JSON.parse(readFileSync(join(root, 'tokens', 'tokens.json'), 'utf8'));
	assertLightAndDark(tokens);
	const css = buildTokensCss(tokens);
	mkdirSync(join(root, 'dist'), { recursive: true });
	writeFileSync(join(root, 'dist', 'tokens.css'), css);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	writeTokensCss(fileURLToPath(new URL('../', import.meta.url)));
}
