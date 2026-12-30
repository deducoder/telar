import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { rules } from '../tests/guard/css-rules';

const css = readFileSync(fileURLToPath(new URL('telar.css', import.meta.url)), 'utf8');

/** A field or a button by its own class, and the native elements of the pieces that are drawn with them. */
const CONTROL = /\.t-(btn|iconbtn|input|fieldbtn|seg|search|stepper|select)(--[\w-]+)?(?![\w-])/;
const NATIVE = /^:?(is\()?(button|input|select|a|label)(?![\w-])/;
const HOLDS = /\.t-(stepper|seg|select)(--[\w-]+)?(?![\w-])/;

/** Cuts a selector where `at` says, but never inside a parenthesis. */
function cut(selector: string, at: RegExp): string[] {
	const parts = [''];
	let deep = 0;
	for (const one of selector) {
		if (one === '(') deep++;
		if (one === ')') deep--;
		if (!deep && at.test(one)) parts.push('');
		else parts[parts.length - 1] += one;
	}
	return parts.map((part) => part.trim()).filter(Boolean);
}
/** Whether the rule is of the box of a field or a button, and not of an icon, a text or an option inside it. */
const ofControl = (selector: string) =>
	cut(selector, /,/).some((one) => {
		const steps = cut(one, /[ >+~]/);
		const last = steps.at(-1)!;
		return !last.includes('::') && (CONTROL.test(last) || (NATIVE.test(last) && steps.slice(0, -1).some((step) => HOLDS.test(step))));
	});
/** A height with its number, and not the one of `tokens` with something taken from it. */
const written = (body: string) => body.split(';').some((one) => /^\s*(min-)?(height|block-size)\s*:.*(?<![\w.-])[1-9][\d.]*px/.test(one) && !one.includes('var(--size-control'));

/** The heights that are not in `tokens`, by their selector, each with its reason. */
const APART: Record<string, string> = {
	'.t-label-row>:where(.t-tipped)>.t-btn--text,.t-label-row>.t-btn--text': 'the action of a label does not make its line taller',
	'.t-stepper.t-stepper--small button': 'the stepper that lives in a line, touched in 44',
	'textarea.t-input,.t-input.t-area': 'the notes grow with what is written in them',
	'.t-upload>.t-iconbtn': 'the mark over a photo, which is not touched: the whole box is'
};

const byHand = (code: string) => rules(code).filter(({ selector, body }) => written(body) && ofControl(selector) && !APART[selector]);

describe('the height of a field or of a button', () => {
	it('comes from `tokens` in the whole stylesheet', () => {
		expect(byHand(css).map(({ line, selector, body }) => `${line}: ${selector}{${body}}`)).toEqual([]);
	});

	it('would not pass written by hand, and says the line', () => {
		const found = (code: string) => byHand(code).map(({ line }) => line);
		expect(found('.t-btn{min-height:48px}\n.t-x{height:48px}\n.t-dialog .t-input{height:44px}')).toEqual([1, 3]);
		expect(found('@media (min-width:1024px){\n.t-iconbtn--small{width:32px;height:32px}}')).toEqual([2]);
		expect(found('.t-btn{min-height:var(--size-control)}.t-btn>.t-ico{height:20px}.t-fieldbtn{height:calc(var(--size-control) - 8px)}')).toEqual([]);
		expect(found('.t-stepper button{height:44px}\n.t-seg>:is(button,a){height:40px}\n.t-select>select option{min-height:44px}')).toEqual([1, 2]);
	});

	it('has only exceptions that are still in the stylesheet', () => {
		const now = rules(css).filter(({ body }) => written(body)).map(({ selector }) => selector);
		expect(Object.keys(APART).filter((one) => !now.includes(one))).toEqual([]);
	});
});
