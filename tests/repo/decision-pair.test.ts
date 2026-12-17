import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = fileURLToPath(new URL('../../', import.meta.url));

function svelteFiles(dir: string): string[] {
	return readdirSync(dir).flatMap((name) => {
		const path = join(dir, name);
		if (statSync(path).isDirectory()) return name === 'tests' || name === 'node_modules' ? [] : svelteFiles(path);
		return name.endsWith('.svelte') ? [path] : [];
	});
}

/** Each decision pair of a file: what sits inside its `t-decide`, up to the end of that box, and what comes right before it. */
function pairs(code: string): { before: string; body: string }[] {
	const found: { before: string; body: string }[] = [];
	for (const match of code.matchAll(/<div class="[^"]*\bt-decide\b[^"]*"[^>]*>/g)) {
		let depth = 1;
		let at = match.index! + match[0].length;
		const tags = /<\/?div\b[^>]*>/g;
		tags.lastIndex = at;
		for (let tag = tags.exec(code); tag && depth > 0; tag = tags.exec(code)) {
			depth += tag[0].startsWith('</') ? -1 : 1;
			at = tag.index;
		}
		found.push({ before: code.slice(Math.max(0, match.index! - 300), match.index!), body: code.slice(match.index! + match[0].length, at) });
	}
	return found;
}

describe('every decision pair', () => {
	const files = [join(root, 'components'), join(root, 'tests/repo/playground/manual/docs'), join(root, 'tests/repo/browser/fixtures'), join(root, 'tests/repo/playground/pieces')].flatMap(svelteFiles);

	it('answers with a primary or a destructive and a secondary, never with a text button, except the two actions on a place', () => {
		const wrong = files.flatMap((file) => {
			const code = readFileSync(file, 'utf8');
			// The actions on a place (t-place) follow its text: they are two actions, not a decision
			return pairs(code)
				.filter((pair) => /\bt-btn--text\b/.test(pair.body) && !/t-place-text/.test(pair.before))
				.map(() => file.slice(root.length));
		});
		expect(wrong).toEqual([]);
	});
});
