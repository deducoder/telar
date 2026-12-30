import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const here = fileURLToPath(new URL('.', import.meta.url));
const css = readFileSync(join(here, 'telar.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

/** Top-level rules of the stylesheet, each with the media query that wraps it, if any. */
function rules(css: string) {
	const found: { media: string; selector: string }[] = [];
	let i = 0;
	while (i < css.length) {
		const open = css.indexOf('{', i);
		if (open < 0) break;
		const head = css.slice(i, open).trim();
		let depth = 1;
		let j = open + 1;
		while (depth > 0 && j < css.length) {
			if (css[j] === '{') depth++;
			if (css[j] === '}') depth--;
			j++;
		}
		const body = css.slice(open + 1, j - 1);
		if (head.startsWith('@supports')) {
			// Its rules go on being read as if they were at the top level
			found.push(...rules(body));
		} else if (head.startsWith('@media')) {
			for (const inner of innerRules(body)) found.push({ media: head, selector: inner });
		} else if (!head.startsWith('@')) {
			found.push({ media: '', selector: head });
		}
		i = j;
	}
	return found;
}

function innerRules(body: string) {
	const out: string[] = [];
	let i = 0;
	while (i < body.length) {
		const open = body.indexOf('{', i);
		if (open < 0) break;
		out.push(body.slice(i, open).trim());
		let depth = 1;
		let j = open + 1;
		while (depth > 0 && j < body.length) {
			if (body[j] === '{') depth++;
			if (body[j] === '}') depth--;
			j++;
		}
		i = j;
	}
	return out;
}

/** Splits a selector list at its top-level commas. */
function split(list: string) {
	const parts: string[] = [];
	let depth = 0;
	let start = 0;
	for (let i = 0; i < list.length; i++) {
		if ('([' .includes(list[i])) depth++;
		if (')]'.includes(list[i])) depth--;
		if (list[i] === ',' && depth === 0) {
			parts.push(list.slice(start, i).trim());
			start = i + 1;
		}
	}
	parts.push(list.slice(start).trim());
	return parts;
}

describe('hover only where there is a pointer', () => {
	const all = rules(css);

	it('keeps every :hover selector inside @media (hover:hover)', () => {
		const loose = all
			.filter((rule) => rule.media !== '@media (hover:hover)')
			.flatMap((rule) => split(rule.selector))
			.filter((selector) => selector.includes(':hover'));
		expect(loose).toEqual([]);
	});

	it('keeps .is-hover outside the media query, so the canvas specimens still show', () => {
		const inMedia = all
			.filter((rule) => rule.media === '@media (hover:hover)')
			.flatMap((rule) => split(rule.selector))
			.filter((selector) => selector.includes('.is-hover'));
		expect(inMedia).toEqual([]);
		const outside = all
			.filter((rule) => rule.media === '')
			.flatMap((rule) => split(rule.selector))
			.filter((selector) => selector.includes('.is-hover'));
		expect(outside.length).toBeGreaterThan(10);
	});

	it('wraps the hover of the button, the row, the menu and the tab bar', () => {
		const wrapped = all
			.filter((rule) => rule.media === '@media (hover:hover)')
			.flatMap((rule) => split(rule.selector));
		for (const selector of ['.t-btn--primary:hover:where(:not(:disabled,.is-disabled,.is-busy))', '.t-choice:hover:not(.is-off)', '.t-menu :is(button,a):hover', '.t-switch:checked:hover:not(:disabled)', '.t-tipwrap:hover>.t-tip', '.t-days>button:not([aria-pressed="true"]):hover:where(:not(:disabled))']) {
			expect(wrapped, selector).toContain(selector);
		}
	});
});
