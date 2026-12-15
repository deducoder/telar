// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import TextArea from '../TextArea.svelte';

let mounted: Record<string, unknown> | undefined;

function setup(props: Record<string, unknown> = {}) {
	const state = $state({ value: '' });
	mounted = mount(TextArea, {
		target: document.body,
		props: {
			get value() {
				return state.value;
			},
			set value(next: string) {
				state.value = next;
			},
			...props
		}
	});
	flushSync();
	return state;
}

const area = () => document.querySelector('textarea') as HTMLTextAreaElement;
const type = (text: string, height: number) => {
	Object.defineProperty(area(), 'scrollHeight', { value: height, configurable: true });
	area().value = text;
	area().dispatchEvent(new Event('input', { bubbles: true }));
	flushSync();
};

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('TextArea', () => {
	it('is a text area of the system that starts at its minimum', () => {
		setup({ placeholder: 'Write here' });
		expect(area().classList.contains('t-input')).toBe(true);
		expect(area().classList.contains('t-area')).toBe(true);
		expect(area().getAttribute('placeholder')).toBe('Write here');
		expect(area().style.height).toBe('');
	});

	it('grows with the text, and the stylesheet keeps it between 104 and 240 without a drag corner', () => {
		const state = setup();
		type('a\nb\nc\nd\ne', 180);
		expect(state.value).toBe('a\nb\nc\nd\ne');
		expect(area().style.height).toBe('180px');
		const css = readFileSync(join(process.cwd(), 'styles/telar.css'), 'utf8');
		expect(css).toMatch(/\.t-input\.t-area\{[^}]*min-height:104px;max-height:240px;[^}]*resize:none;overflow-y:auto\}/);
	});

	it('measures again when the text shrinks', () => {
		setup();
		type('long', 200);
		type('x', 90);
		expect(area().style.height).toBe('90px');
	});

	it('sizes itself to a value that arrives from outside', async () => {
		const state = setup();
		Object.defineProperty(area(), 'scrollHeight', { value: 150, configurable: true });
		state.value = 'loaded text';
		flushSync();
		await Promise.resolve();
		flushSync();
		expect(area().style.height).toBe('150px');
	});

	it('marks itself invalid with the error the product gives: the error border and the message under it', () => {
		setup({ invalid: 'Escribe una dirección' });
		expect(area().classList.contains('is-error')).toBe(true);
		const help = area().nextElementSibling as HTMLElement;
		expect(help.matches('span.t-help.t-help--error')).toBe(true);
		expect(help.textContent?.trim()).toBe('Escribe una dirección');
		expect(help.querySelector('svg.t-ico[aria-hidden="true"]')).not.toBeNull();
	});

	it('tells a screen reader it is invalid and reads the error as its description, after any help of the product', () => {
		document.body.innerHTML = '<span id="hint">Calle y número</span>';
		setup({ invalid: 'Escribe una dirección', 'aria-describedby': 'hint' });
		expect(area().getAttribute('aria-invalid')).toBe('true');
		const ids = area().getAttribute('aria-describedby')!.split(' ');
		const description = ids.map((id) => document.getElementById(id)?.textContent?.trim()).join(' ');
		expect(description).toBe('Escribe una dirección Calle y número');
	});

	it('looks as today without an error: no error border, no message and nothing said to a screen reader', () => {
		setup({ id: 'desc' });
		expect(area().classList.contains('is-error')).toBe(false);
		expect(area().hasAttribute('aria-invalid')).toBe(false);
		expect(area().hasAttribute('aria-describedby')).toBe(false);
		expect(document.querySelector('.t-help')).toBeNull();
		expect(area().nextElementSibling).toBeNull();
	});
});
