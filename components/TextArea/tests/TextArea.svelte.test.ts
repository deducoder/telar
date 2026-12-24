// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { forgetDeprecations } from '../../shared/deprecated';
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

	it('calls the oninput of the product and still grows', () => {
		const heard: string[] = [];
		const state = setup({ oninput: (event: Event) => heard.push((event.currentTarget as HTMLTextAreaElement).value, state.value) });
		type('Hola', 180);
		expect(heard).toEqual(['Hola', 'Hola']);
		expect(area().style.height).toBe('180px');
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

describe('TextArea with the parts of a Field', () => {
	/** A text area whose props can change afterwards, as a product writes it. */
	function draw(props: Record<string, unknown>, target: Element = document.body) {
		const state = $state<Record<string, unknown>>({ value: '', ...props });
		const bound = {};
		for (const key of Object.keys(state)) Object.defineProperty(bound, key, { enumerable: true, get: () => state[key], set: (next) => (state[key] = next) });
		mounted = mount(TextArea, { target, props: bound as never });
		flushSync();
		return state;
	}
	const text = (node: Element | null | undefined) => node?.textContent?.replace(/\s+/g, ' ').trim();
	const status = () => document.querySelector<HTMLElement>('[role="status"]')!;
	const answer = () => ({ says: text(status().querySelector('.t-help')), tone: status().querySelector('.t-help')?.className });
	const leave = () => {
		area().focus();
		area().blur();
		flushSync();
	};

	it('carries its name, its help, whether it can be left empty and its count, as Field does', () => {
		draw({ label: 'Notas', help: 'Solo las ve tu equipo.', optional: 'opcional', maxlength: 140, count: (written: number, max: number) => `${written} de ${max}` });
		expect(text(document.querySelector('.t-field > label.t-label'))).toBe('Notas (opcional)');
		expect(area().labels![0]).toBe(document.querySelector('label'));
		expect(answer()).toEqual({ says: 'Solo las ve tu equipo.', tone: 't-help' });
		type('Hola', 104);
		expect(text(document.querySelector('.t-field-foot > .t-help'))).toBe('4 de 140');
		const read = area().getAttribute('aria-describedby')!.split(' ').map((id) => text(document.getElementById(id)));
		expect(read).toEqual(['Solo las ve tu equipo.', '4 de 140']);
	});

	it('says its error on leaving, on sending its form or with submitted, never while it is typed', () => {
		const state = draw({ label: 'Dirección', error: 'Escribe la calle y el número.', submitted: false });
		type('Centro', 104);
		expect(answer().says).toBeUndefined();
		leave();
		expect(answer()).toEqual({ says: 'Escribe la calle y el número.', tone: 't-help t-help--error' });
		expect([area().classList.contains('is-error'), area().getAttribute('aria-invalid')]).toEqual([true, 'true']);
		unmount(mounted!);
		const form = document.body.appendChild(document.createElement('form'));
		draw({ label: 'Dirección', error: 'Escribe la calle y el número.' }, form);
		form.dispatchEvent(new SubmitEvent('submit', { bubbles: true, cancelable: true }));
		flushSync();
		expect(answer().says).toBe('Escribe la calle y el número.');
		unmount(mounted!);
		const sent = draw({ label: 'Dirección', error: 'Escribe la calle y el número.', submitted: false });
		sent.submitted = true;
		flushSync();
		expect(answer().says).toBe('Escribe la calle y el número.');
		expect(state).not.toBe(sent);
	});

	it('lets the error win, then what it checks and then the success, which goes when it is typed in again', () => {
		const state = draw({ label: 'Notas', error: 'Mal', checking: 'Revisando…', success: 'Bien', submitted: true });
		expect(answer().says).toBe('Mal');
		state.error = undefined;
		flushSync();
		expect(answer()).toEqual({ says: 'Revisando…', tone: 't-help t-help--info' });
		state.checking = undefined;
		flushSync();
		expect(answer()).toEqual({ says: 'Bien', tone: 't-help t-help--success' });
		expect(area().classList.contains('is-ok')).toBe(true);
		type('x', 104);
		expect(answer().says).toBeUndefined();
	});

	it('calls the oninput of the product when it has a name, and still grows and drops its success', () => {
		const oninput = vi.fn();
		draw({ label: 'Notas', success: 'Bien', oninput });
		expect(answer().says).toBe('Bien');
		type('Hola', 180);
		expect(oninput).toHaveBeenCalledTimes(1);
		expect(area().style.height).toBe('180px');
		expect(answer().says).toBeUndefined();
	});

	it('keeps the same text area, with what is written, when an answer arrives and it has no name of its own', () => {
		const state = draw({ error: undefined });
		const before = area();
		const region = status();
		before.focus();
		state.error = 'Mal';
		flushSync();
		expect(area()).toBe(before);
		before.blur();
		flushSync();
		expect(status()).toBe(region);
		expect(answer().says).toBe('Mal');
		expect(document.querySelector('.t-field')).toBeNull();
	});

	it('warns once in development that invalid is removed in v0.16.0 and that error replaces it', () => {
		forgetDeprecations();
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		setup({ invalid: 'Escribe una dirección' });
		unmount(mounted!);
		setup({ invalid: 'Escribe una dirección' });
		expect(warn.mock.calls).toEqual([['TextArea: `invalid` is deprecated, use `error`; it is removed in v0.16.0.']]);
		warn.mockRestore();
	});
});
