// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest';
import { mount, unmount, flushSync } from 'svelte';
import CodeInput from '../CodeInput.svelte';

let cmp: ReturnType<typeof mount> | undefined;
afterEach(() => {
	if (cmp) unmount(cmp);
	cmp = undefined;
	document.body.innerHTML = '';
});

function render(props: Record<string, unknown> = {}) {
	const state = $state({ value: '' });
	cmp = mount(CodeInput, {
		target: document.body,
		props: {
			label: 'Code',
			...props,
			get value() {
				return state.value;
			},
			set value(v: string) {
				state.value = v;
			}
		} as never
	});
	return state;
}

const input = () => document.querySelector<HTMLInputElement>('.t-code-input > input')!;
const boxes = () => [...document.querySelectorAll<HTMLElement>('.t-code-input > span')];
const shown = () => boxes().map((b) => b.textContent);
function enter(text: string) {
	input().value = text;
	input().dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText' }));
	flushSync();
}

describe('CodeInput', () => {
	it('is one labelled input over aria-hidden boxes, ready for the one-time code', () => {
		render();
		expect(input().getAttribute('aria-label')).toBe('Code');
		expect(input().getAttribute('autocomplete')).toBe('one-time-code');
		expect(input().getAttribute('autocapitalize')).toBe('characters');
		expect(input().maxLength).toBe(4);
		expect(boxes()).toHaveLength(4);
		for (const b of boxes()) expect(b.getAttribute('aria-hidden')).toBe('true');
	});

	it('uppercases what is typed and draws it box by box', () => {
		const s = render();
		enter('a');
		expect(s.value).toBe('A');
		expect(input().value).toBe('A');
		expect(shown()).toEqual(['A', '', '', '']);
		enter('Ab');
		expect(shown()).toEqual(['A', 'B', '', '']);
	});

	it('keeps out a character the product does not accept', () => {
		const s = render();
		enter('a');
		enter('A-');
		expect(s.value).toBe('A');
		expect(input().value).toBe('A');
	});

	it('takes only the product characters of a paste and drops the rest', () => {
		const s = render();
		enter('a-b c9z8q');
		expect(s.value).toBe('ABC9');
		expect(shown()).toEqual(['A', 'B', 'C', '9']);
	});

	it('deleting backwards clears the last box', () => {
		const s = render();
		enter('abc');
		input().value = 'AB';
		input().dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'deleteContentBackward' }));
		flushSync();
		expect(s.value).toBe('AB');
		expect(shown()).toEqual(['A', 'B', '', '']);
	});

	it('tells the product once when the code is complete', () => {
		const oncomplete = vi.fn();
		render({ oncomplete });
		enter('abc');
		expect(oncomplete).not.toHaveBeenCalled();
		enter('abcd');
		expect(oncomplete).toHaveBeenCalledExactlyOnceWith('ABCD');
		enter('abcd');
		expect(oncomplete).toHaveBeenCalledTimes(1);
	});

	it('marks the next box while it has focus, and none otherwise', () => {
		render();
		enter('ab');
		expect(document.querySelector('.is-on')).toBeNull();
		input().focus();
		flushSync();
		expect(boxes().map((b) => b.classList.contains('is-on'))).toEqual([false, false, true, false]);
		expect(boxes()[2].querySelector('i')).toBeTruthy();
		enter('abcd');
		expect(boxes().map((b) => b.classList.contains('is-on'))).toEqual([false, false, false, true]);
		input().blur();
		flushSync();
		expect(document.querySelector('.is-on')).toBeNull();
	});

	it('shows no caret when the code is full, keeps the focus outline on the last box, and brings the caret back on deleting', () => {
		render();
		input().focus();
		enter('abcd');
		expect(document.querySelector('.t-code-input i')).toBeNull();
		expect(boxes().map((b) => b.classList.contains('is-on'))).toEqual([false, false, false, true]);
		input().value = 'ABC';
		input().dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'deleteContentBackward' }));
		flushSync();
		expect(boxes().map((b) => !!b.querySelector('i'))).toEqual([false, false, false, true]);
		expect(boxes()[3].classList.contains('is-on')).toBe(true);
	});

	it('marks every box with the error border and links the help', () => {
		render({ error: true, describedby: 'help' });
		expect(document.querySelector('.t-code-input')!.classList.contains('is-error')).toBe(true);
		expect(input().getAttribute('aria-invalid')).toBe('true');
		expect(input().getAttribute('aria-describedby')).toBe('help');
	});

	it('follows a value that the product sets', () => {
		const s = render();
		s.value = 'QW';
		flushSync();
		expect(input().value).toBe('QW');
		expect(shown()).toEqual(['Q', 'W', '', '']);
	});

	it('takes the length, the mode and the characters from the product', () => {
		const s = render({ length: 6, inputmode: 'numeric', accept: /[0-9]/ });
		expect(boxes()).toHaveLength(6);
		expect(document.querySelector<HTMLElement>('.t-code-input')!.style.getPropertyValue('--n')).toBe('6');
		expect(input().getAttribute('inputmode')).toBe('numeric');
		enter('12ab34');
		expect(s.value).toBe('1234');
	});
});

describe('CodeInput in a form without script', () => {
	it('puts its value in a hidden input with its name, and sends it', () => {
		const form = document.body.appendChild(document.createElement('form'));
		const state = $state({ value: 'AB12' });
		cmp = mount(CodeInput, {
			target: form,
			props: { label: 'Code', name: 'code', get value() { return state.value; }, set value(v: string) { state.value = v; } } as never
		});
		flushSync();
		expect(form.querySelector<HTMLInputElement>('input[type="hidden"][name="code"]')!.value).toBe('AB12');
		expect(new FormData(form).get('code')).toBe('AB12');
	});
});
