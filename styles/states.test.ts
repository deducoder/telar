import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const css = readFileSync(fileURLToPath(new URL('telar.css', import.meta.url)), 'utf8');

type Rule = { line: number; selector: string; body: string; forced: boolean };

/** Every rule of a stylesheet with the line it is in, also the ones inside `@media` and the like; `forced`, the ones only for the colors of the system. */
function rules(code: string): Rule[] {
	const text = code.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '));
	const found: Rule[] = [];
	const heads: string[] = [];
	let start = 0;
	let quote = '';
	for (let i = 0; i < text.length; i++) {
		if (quote) {
			if (text[i] === quote) quote = '';
		} else if (text[i] === '"' || text[i] === "'") quote = text[i];
		else if (text[i] === '{') {
			heads.push(text.slice(start, i));
			start = i + 1;
		} else if (text[i] === '}') {
			const head = heads.pop() ?? '';
			const at = start - head.trimStart().length - 1;
			if (!head.trim().startsWith('@') && text.slice(start, i).trim()) found.push({ line: text.slice(0, at).split('\n').length, selector: head.trim(), body: text.slice(start, i).trim(), forced: heads.some((one) => one.includes('forced-colors')) });
			start = i + 1;
		} else if (text[i] === ';' && !heads.length) start = i + 1;
	}
	return found;
}

/** A focus ring that is not the blue of the accent, the red of what destroys or is wrong, nor the green of what was checked, each with its reason. */
const RING_APART: Record<string, string> = {
	'.t-swipe-act:focus-visible': 'a red ring is not seen inside its red ground',
	':is(.t-link--inline,.t-file-again):is(:focus-visible:not([data-quiet]),.is-focus)': 'its first shadow is the ground of the page, between the text and the ring'
};

describe('the ring of the focus', () => {
	it('has only the colors of the list of states in the whole stylesheet', () => {
		const wrong = rules(css)
			.filter(({ selector, body, forced }) => !forced && /focus/.test(selector) && !RING_APART[selector] && /(outline(-color)?|box-shadow|border-color):[^;]*var\(--(?!accent\)|danger\)|success\)|t-ring\)|t-ring,var\(--accent\)\))/.test(body))
			.map(({ line, selector, body }) => `${line}: ${selector}{${body}}`);
		expect(wrong).toEqual([]);
	});
});
