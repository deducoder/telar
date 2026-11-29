import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildTokensCss } from './css.ts';
import { assertLightAndDark } from './validate.ts';

/** The deprecated tokens of `styles/deprecated.json` and the token each one is an alias of, each with its `--`. */
export function readAliases(root: string): Record<string, string> {
	// A repository with no registry has nothing deprecated
	if (!existsSync(join(root, 'styles', 'deprecated.json'))) return {};
	const registry = JSON.parse(readFileSync(join(root, 'styles', 'deprecated.json'), 'utf8')) as { tokens: Record<string, { replacedBy: string }> };
	return Object.fromEntries(Object.entries(registry.tokens).map(([old, { replacedBy }]) => [old, replacedBy]));
}

/** Reads `tokens/tokens.json` of the repository at `root` and writes `dist/tokens.css`. */
export function writeTokensCss(root: string): void {
	const tokens = JSON.parse(readFileSync(join(root, 'tokens', 'tokens.json'), 'utf8'));
	assertLightAndDark(tokens);
	const css = buildTokensCss(tokens, readAliases(root));
	mkdirSync(join(root, 'dist'), { recursive: true });
	writeFileSync(join(root, 'dist', 'tokens.css'), css);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	writeTokensCss(fileURLToPath(new URL('../', import.meta.url)));
}
