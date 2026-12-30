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

/** What says that a rule is of a state; what is inside `:not()` is what the rule leaves out. */
const STATE = /:hover|:active|:focus|:disabled|:checked|:indeterminate|:open|\[aria-(expanded|disabled|selected|pressed|checked|current|invalid|busy)|\.is-(hover|active|focus|disabled|off|on|busy|quiet|open|error|ok|bad)(?![\w-])/;
/** A color, a light or an opacity with its amount written in it. */
const WRITTEN = /color-mix\([^;]*?(?<![\w-])[\d.]+%|rgba?\([^;)]*\/\s*0?\.\d|brightness\([\d.]+\)|(?:^|;)\s*opacity:\s*0?\.\d/;

/** The amounts that are not of the list of states, by the start of their selector, each with its reason. */
const AMOUNT_APART: Record<string, string> = {
	'.t-upload:has(.img):hover': 'a photo has no color to mix, so it darkens',
	'.t-file-one:hover': 'a photo has no color to mix, so it darkens',
	'.t-upload.is-busy .img': 'a photo that goes up, under its progress, is not off',
	'.t-file-grid>:is(.is-busy,.is-error)>:is(img,.t-file-doc)': 'a photo that goes up, or that did not, is not off',
	'.t-file--photo .t-upload.is-bad>.img': 'a photo that did not go up is not off',
	'.t-chip-x.is-hover>.t-chip-mark': 'the circle of the X starts at 14, not at the gray of rest, so it is seen inside the chip',
	'.t-chip-x:hover:not(:disabled)>.t-chip-mark': 'the circle of the X starts at 14, not at the gray of rest, so it is seen inside the chip',
	':is(.t-screen:not(:has(>.t-sumbar-wrap))>.t-tabbar-wrap': 'what fades under a bar at the foot, open or not',
	'.t-btn--float:is(:disabled,.is-disabled)': 'the amount of the token, written as a percentage, only for its text',
	'.t-week-day.is-off': 'the ground of a day that is closed, which is not a control'
};

/** The rules of a state with their amount written by hand, with the line they are in. */
const byHand = (code: string) =>
	rules(code).filter(({ selector, body, forced }) => {
		let kept = selector;
		for (let before = ''; before !== kept; ) [before, kept] = [kept, kept.replace(/:not\((?:[^()]|\([^()]*\))*\)/g, '')];
		return !forced && STATE.test(kept) && WRITTEN.test(body);
	});

describe('the amount of a state', () => {
	it('comes from the tokens in the whole stylesheet', () => {
		const wrong = byHand(css)
			.filter(({ selector }) => !Object.keys(AMOUNT_APART).some((one) => selector.startsWith(one)))
			.map(({ line, selector, body }) => `styles/telar.css:${line}: ${selector}{${body}}`);
		expect(wrong).toEqual([]);
	});

	it.each([
		['a pointed at piece', '.t-x{color:red}\n@media (hover:hover){.t-x:hover{background:color-mix(in srgb,var(--text) 6%,transparent)}}', '.t-x:hover'],
		['a disabled piece', '.t-x{color:red}\n.t-x:disabled{opacity:.5}', '.t-x:disabled'],
		['a chosen piece', '.t-x{color:red}\n.t-x[aria-selected="true"]{background:rgb(0 0 0 / .12)}', '.t-x[aria-selected="true"]'],
		['a photo', '.t-x{color:red}\n.t-x.is-active{filter:brightness(.9)}', '.t-x.is-active']
	])('is found when it is written by hand in %s, with its line', (_, code, selector) => {
		expect(byHand(code).map((one) => [one.line, one.selector])).toEqual([[2, selector]]);
	});

	it('is not asked of what is not a state, nor of what takes it from the tokens', () => {
		expect(byHand('.t-x{background:color-mix(in srgb,var(--text) 5%,transparent)}.t-x:not(.is-off){opacity:.4}.t-x:hover{background:color-mix(in srgb,var(--text) var(--state-hover),transparent)}.t-x:disabled{opacity:var(--state-disabled)}')).toEqual([]);
	});

	it('leaves apart only what is still in the stylesheet', () => {
		const found = byHand(css);
		expect(Object.keys(AMOUNT_APART).filter((one) => !found.some(({ selector }) => selector.startsWith(one)))).toEqual([]);
	});
});
