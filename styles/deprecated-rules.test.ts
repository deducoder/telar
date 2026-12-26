import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const read = (file: string) => readFileSync(fileURLToPath(new URL(file, import.meta.url)), 'utf8');

/** The parts of a text between the commas that no parenthesis, bracket or string holds. */
function split(list: string): string[] {
	const parts = [''];
	let depth = 0;
	let quote = '';
	for (const char of list) {
		if (quote) quote = char === quote ? '' : quote;
		else if (char === '"' || char === "'") quote = char;
		else if (char === '(' || char === '[') depth++;
		else if (char === ')' || char === ']') depth--;
		else if (char === ',' && depth === 0) {
			parts.push('');
			continue;
		}
		parts[parts.length - 1] += char;
	}
	return parts.map((part) => part.trim());
}

/** Where the parenthesis that opens at `from` closes. */
function closing(text: string, from: number): number {
	for (let at = from, depth = 0; at < text.length; at++) {
		if (text[at] === '(') depth++;
		if (text[at] === ')' && --depth === 0) return at;
	}
	return text.length;
}

/** A selector as it styles the deprecated classes: one that names them only inside `:is()`, `:has()` and the like keeps in each of those lists just the parts that name one, so another class that joins a shared list changes nothing. One anchored on a deprecated class is kept whole. */
function own(selector: string, names: (text: string) => boolean): string {
	let outside = selector;
	while (/\([^()]*\)/.test(outside)) outside = outside.replace(/\([^()]*\)/g, '');
	if (names(outside)) return selector;
	let result = '';
	let from = 0;
	for (const found of selector.matchAll(/:(?:is|where|not|has)\(/g)) {
		if (found.index < from) continue;
		const open = found.index + found[0].length - 1;
		const close = closing(selector, open);
		const list = split(selector.slice(open + 1, close));
		const kept = list.filter(names);
		result += selector.slice(from, open + 1) + (kept.length ? kept.map((one) => own(one, names)) : list).join(',');
		from = close;
	}
	return result + selector.slice(from);
}

/** Every rule of a stylesheet that names one of these classes, one per line, in order: the media or support query it is in, its selectors that name one and its declarations. */
function rulesOf(css: string, classes: string[]): string[] {
	const pattern = new RegExp(`\\.(?:${classes.join('|')})(?![\\w-])`);
	const names = (text: string) => pattern.test(text);
	const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
	const found: string[] = [];
	const queries: string[] = [];
	let current = '';
	let quote = '';
	for (let at = 0; at < text.length; at++) {
		const char = text[at];
		if (quote) quote = char === quote ? '' : quote;
		else if (char === '"' || char === "'") quote = char;
		else if (char === ';') {
			current = '';
			continue;
		} else if (char === '}') {
			queries.pop();
			current = '';
			continue;
		} else if (char === '{') {
			const prelude = current.trim();
			current = '';
			if (/^@(media|supports|container|layer)\b/.test(prelude)) {
				queries.push(prelude);
				continue;
			}
			let end = at + 1;
			for (let depth = 1, inside = ''; end < text.length; end++) {
				if (inside) inside = text[end] === inside ? '' : inside;
				else if (text[end] === '"' || text[end] === "'") inside = text[end];
				else if (text[end] === '{') depth++;
				else if (text[end] === '}' && --depth === 0) break;
			}
			const selectors = prelude.startsWith('@') ? [] : split(prelude).filter(names);
			if (selectors.length) found.push(`${queries.map((query) => `${query} | `).join('')}${selectors.map((one) => own(one, names)).join(',')}{${text.slice(at + 1, end).trim()}}`);
			at = end;
			continue;
		}
		current += char;
	}
	return found;
}

describe('the rules of a deprecated class', () => {
	const css = '.t-old{color:red;margin:0}\na:is(.t-row,.t-old):hover{outline:0}\n.t-x:not(:has(>.t-old,.t-y)){gap:4px}\n@media (hover:hover){.t-new,.t-old{top:0}}\n.t-old--big{color:blue}';
	const rules = rulesOf(css, ['t-old']);

	it('are its own selectors and declarations, with the query they are in', () => {
		expect(rules).toEqual(['.t-old{color:red;margin:0}', 'a:is(.t-old):hover{outline:0}', '.t-x:not(:has(>.t-old)){gap:4px}', '@media (hover:hover) | .t-old{top:0}']);
	});

	it('do not change when another class joins a list they share', () => {
		const joined = css.replace('.t-row,', '.t-row,.t-other,').replace('.t-y))', '.t-y,.t-other))').replace('.t-new,', '.t-new,.t-other,');
		expect(joined).not.toBe(css);
		expect(rulesOf(joined, ['t-old'])).toEqual(rules);
	});

	it('change when a declaration of theirs changes or goes', () => {
		expect(rulesOf(css.replace('color:red;', ''), ['t-old'])).not.toEqual(rules);
		expect(rulesOf(css.replace('gap:4px', 'gap:8px'), ['t-old'])).not.toEqual(rules);
	});
});

describe('what Telar deprecates in telar.css', () => {
	const classes = Object.keys(JSON.parse(read('./deprecated.json')) as Record<string, unknown>);
	const rules = rulesOf(read('./telar.css'), classes);

	// A deprecated class looks the same until it is removed. When one is removed, or the registry changes, `vitest -u` writes the file again
	it('keeps the rules it had when it was deprecated', async () => {
		await expect(`${rules.join('\n')}\n`).toMatchFileSnapshot('./deprecated-rules.txt');
	});

	it('has a rule for every class of the registry', () => {
		expect(classes.filter((name) => !rulesOf(read('./telar.css'), [name]).length)).toEqual([]);
	});
});
