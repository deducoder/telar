// @vitest-environment jsdom
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { mount, unmount, flushSync } from 'svelte';
import { forgetDeprecations, mode } from '../../shared/deprecated';
import OptionGroup from '../OptionGroup.svelte';

const options = [
	{ value: 'a', label: 'Alpha' },
	{ value: 'b', label: 'Beta' },
	{ value: 'c', label: 'Gamma' }
];

let cmp: ReturnType<typeof mount> | undefined;
afterEach(() => {
	if (cmp) unmount(cmp);
	cmp = undefined;
	document.body.innerHTML = '';
});

function render(props: Record<string, unknown> = {}) {
	const state = $state({ value: 'b', ...props });
	cmp = mount(OptionGroup, {
		target: document.body,
		props: {
			label: 'Pick one',
			options,
			...props,
			get value() {
				return state.value as string;
			},
			set value(v: string) {
				state.value = v;
			}
		} as never
	});
	return state;
}

const radios = () => [...document.querySelectorAll<HTMLElement>('[role="radio"]')];
const key = (el: HTMLElement, k: string) => {
	el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
	flushSync();
};

describe('OptionGroup', () => {
	it('reads as a radiogroup with the label', () => {
		render();
		const g = document.querySelector('[role="radiogroup"]')!;
		expect(g.getAttribute('aria-label')).toBe('Pick one');
		expect(radios().map((r) => r.getAttribute('aria-checked'))).toEqual(['false', 'true', 'false']);
	});

	it('Tab lands on the chosen option only', () => {
		render();
		expect(radios().map((r) => r.tabIndex)).toEqual([-1, 0, -1]);
	});

	it('Tab lands on the first option when none is chosen', () => {
		render({ value: '' });
		expect(radios().map((r) => r.tabIndex)).toEqual([0, -1, -1]);
	});

	it('arrows move focus and choose, wrapping around', () => {
		const s = render();
		key(radios()[1], 'ArrowRight');
		expect(s.value).toBe('c');
		expect(document.activeElement).toBe(radios()[2]);
		key(radios()[2], 'ArrowRight');
		expect(s.value).toBe('a');
		key(radios()[0], 'ArrowLeft');
		expect(s.value).toBe('c');
		key(radios()[2], 'ArrowUp');
		expect(s.value).toBe('b');
		key(radios()[1], 'ArrowDown');
		expect(s.value).toBe('c');
	});

	it('Home and End go to the ends', () => {
		const s = render();
		key(radios()[1], 'End');
		expect(s.value).toBe('c');
		key(radios()[2], 'Home');
		expect(s.value).toBe('a');
	});

	it('a click chooses', () => {
		const s = render();
		radios()[2].click();
		flushSync();
		expect(s.value).toBe('c');
		expect(radios()[2].getAttribute('aria-checked')).toBe('true');
	});

	it('skips disabled options', () => {
		const s = render({
			options: [options[0], { ...options[1], disabled: true }, options[2]],
			value: 'a'
		});
		key(radios()[0], 'ArrowRight');
		expect(s.value).toBe('c');
	});

	it('slides the segmented indicator with --segs and --shown', () => {
		const s = render();
		const g = document.querySelector<HTMLElement>('.t-seg')!;
		expect(g.firstElementChild!.className).toBe('t-seg-ind');
		expect(g.style.getPropertyValue('--segs')).toBe('3');
		expect(g.style.getPropertyValue('--shown')).toBe('1');
		radios()[2].click();
		flushSync();
		expect(g.style.getPropertyValue('--shown')).toBe('2');
		expect(s.value).toBe('c');
	});

	it('says which way the indicator travels before it moves, so its edges leave in the right order', () => {
		render({ value: 'b' });
		const g = document.querySelector<HTMLElement>('.t-seg')!;
		radios()[2].click();
		flushSync();
		expect(g.getAttribute('data-dir')).toBe('r');
		radios()[0].click();
		flushSync();
		expect(g.getAttribute('data-dir')).toBe('l');
		expect(g.style.getPropertyValue('--shown')).toBe('0');
	});

	it('draws no indicator when nothing is chosen', () => {
		render({ value: '' });
		expect(document.querySelector('.t-seg-ind')).toBeNull();
	});

	it('renders each kind with its t- class', () => {
		render({ kind: 'segmented' });
		expect(document.querySelector('.t-seg')).toBeTruthy();
		unmount(cmp!);
		document.body.innerHTML = '';
		render({ kind: 'swatches', options: options.map((o) => ({ ...o, color: '#123456' })) });
		expect(document.querySelector('.t-swatches .t-swatch')).toBeTruthy();
		expect((radios()[0] as HTMLElement).style.background).toContain('rgb');
		expect(radios()[0].getAttribute('aria-label')).toBe('Alpha');
		unmount(cmp!);
		document.body.innerHTML = '';
		render({ kind: 'tiles', options: options.map((o) => ({ ...o, sample: 'Ag' })) });
		expect(document.querySelector('.t-tiles .t-tile b')!.textContent).toBe('Ag');
		expect(document.querySelector('.t-tile span')!.textContent).toBe('Alpha');
	});
});

describe('OptionGroup kind="rows"', () => {
	const priced = [
		{ value: 'a', label: 'Alpha', trailing: '$10' },
		{ value: 'b', label: 'Beta', trailing: '14 días' },
		{ value: 'c', label: 'Gamma', disabled: true }
	];
	const rows = () => [...document.querySelectorAll<HTMLElement>('.t-choice')];

	it('renders each option as a .t-choice with a real radio and its trailing text on the right', () => {
		render({ kind: 'rows', options: priced });
		expect(document.querySelector('[role="radiogroup"]')!.getAttribute('aria-label')).toBe('Pick one');
		expect(rows()).toHaveLength(3);
		const inputs = rows().map((r) => r.querySelector<HTMLInputElement>('input[type="radio"].t-radio')!);
		expect(inputs.every(Boolean)).toBe(true);
		expect(inputs.map((i) => i.checked)).toEqual([false, true, false]);
		expect(new Set(inputs.map((i) => i.name)).size).toBe(1);
		expect(rows()[0].querySelector('span:not(.x)')!.textContent).toBe('Alpha');
		expect(rows()[1].querySelector('.x')!.textContent).toBe('14 días');
		expect(rows()[2].querySelector('.x')).toBeNull();
	});

	it('marks a disabled option with .is-off and disables its radio', () => {
		render({ kind: 'rows', options: priced });
		expect(rows().map((r) => r.classList.contains('is-off'))).toEqual([false, false, true]);
		expect(rows()[2].querySelector<HTMLInputElement>('input')!.disabled).toBe(true);
	});

	it('changes the value and calls onchange when a row is chosen', () => {
		let seen = '';
		const state = render({ kind: 'rows', options: priced, onchange: (v: string) => (seen = v) });
		const input = rows()[0].querySelector<HTMLInputElement>('input')!;
		input.click();
		flushSync();
		expect(state.value).toBe('a');
		expect(seen).toBe('a');
	});
});

describe('OptionGroup in a form without script', () => {
	it.each(['swatches', 'tiles'])('sends the current value of %s through its radios, named by name, with no hidden input', (kind) => {
		const form = document.body.appendChild(document.createElement('form'));
		cmp = mount(OptionGroup, { target: form, props: { label: 'Pick one', options, value: 'b', kind, name: 'plan' } as never });
		flushSync();
		expect(new FormData(form).get('plan')).toBe('b');
		expect(form.querySelectorAll('input[type="hidden"]')).toHaveLength(0);
		expect(form.querySelectorAll('input[type="radio"][name="plan"]')).toHaveLength(options.length);
	});

	it('sends the chosen row of rows through its radios, named by name', () => {
		const form = document.body.appendChild(document.createElement('form'));
		cmp = mount(OptionGroup, { target: form, props: { label: 'Pick one', options, value: 'c', kind: 'rows', name: 'plan' } as never });
		flushSync();
		expect(new FormData(form).get('plan')).toBe('c');
	});
});

describe('OptionGroup tiles with typefaces', () => {
	const faces = [
		{ value: 'serif', label: 'Clásica', sample: 'Aa', font: 'Georgia, serif' },
		{ value: 'mono', label: 'Máquina', sample: 'Aa', font: 'ui-monospace, monospace' },
		{ value: 'plain', label: 'Sencilla', sample: 'Aa' }
	];

	it('writes each sample in the typeface of its option and leaves the label alone', () => {
		render({ kind: 'tiles', options: faces });
		const samples = [...document.querySelectorAll<HTMLElement>('.t-tile b')];
		expect(samples.map((b) => b.style.fontFamily)).toEqual(['Georgia, serif', 'ui-monospace, monospace', '']);
		for (const span of document.querySelectorAll<HTMLElement>('.t-tile span')) expect(span.getAttribute('style')).toBeNull();
	});

	it('draws the sample of an option without a typeface as before, with no style', () => {
		render({ kind: 'tiles', options: faces });
		expect(document.querySelectorAll<HTMLElement>('.t-tile b')[2].hasAttribute('style')).toBe(false);
	});
});

describe('OptionGroup kind="segmented" in a form', () => {
	const form = () => document.body.appendChild(document.createElement('form'));

	it('sends the option chosen through its radios, named by name, with no hidden input', () => {
		const f = form();
		cmp = mount(OptionGroup, { target: f, props: { label: 'Pick one', options, value: 'b', name: 'plan' } as never });
		flushSync();
		const inputs = [...f.querySelectorAll<HTMLInputElement>('.t-seg > label > input[type="radio"]')];
		expect(inputs.map((i) => i.value)).toEqual(['a', 'b', 'c']);
		expect(new Set(inputs.map((i) => i.name))).toEqual(new Set(['plan']));
		expect(f.querySelectorAll('input[type="hidden"]')).toHaveLength(0);
		expect(new FormData(f).get('plan')).toBe('b');
		inputs[2].click();
		flushSync();
		expect(new FormData(f).get('plan')).toBe('c');
	});
});

describe('OptionGroup kind="segmented" and what is available', () => {
	it('leaves out an option that is not available', () => {
		render({ options: [options[0], { ...options[1], disabled: true }, options[2]], value: 'a' });
		expect(radios().map((r) => r.textContent!.trim())).toEqual(['Alpha', 'Gamma']);
		expect(document.querySelector<HTMLElement>('.t-seg')!.style.getPropertyValue('--segs')).toBe('2');
	});

	it('does not draw with fewer than two options available', () => {
		render({ options: [options[0], { ...options[1], disabled: true }, { ...options[2], disabled: true }], value: 'a' });
		expect(document.querySelector('.t-seg')).toBeNull();
		expect(document.querySelector('[role="radiogroup"]')).toBeNull();
	});
});

describe('OptionGroup kind="rows" with an option that is not available', () => {
	it('says why at the right of its row', () => {
		render({ kind: 'rows', options: [{ value: 'a', label: 'Envío', trailing: '$50' }, { value: 'b', label: 'Recoger', disabled: true, reason: 'Cerrado hoy', trailing: '$0' }], value: 'a' });
		const off = document.querySelector('.t-choice.is-off')!;
		expect(off.querySelector('.x')!.textContent).toBe('Cerrado hoy');
	});
});

describe('OptionGroup in rows, deprecated', () => {
	const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
	beforeEach(() => {
		forgetDeprecations();
		warn.mockClear();
	});
	afterEach(() => {
		mode.development = true;
	});

	it('warns once in development that Choice replaces them and when they are removed, and works the same', () => {
		render({ kind: 'rows' });
		flushSync();
		unmount(cmp!);
		const state = render({ kind: 'rows' });
		flushSync();
		expect(warn.mock.calls).toEqual([['OptionGroup: `kind.rows` is deprecated, use `Choice`; it is removed in v0.16.0.']]);
		document.querySelectorAll<HTMLInputElement>('.t-choice > .t-radio')[2].click();
		flushSync();
		expect(state.value).toBe('c');
	});

	it('does not warn in its other kinds, which stay', () => {
		for (const kind of [undefined, 'segmented', 'swatches', 'tiles']) {
			render({ kind });
			flushSync();
			unmount(cmp!);
		}
		cmp = undefined;
		expect(warn).not.toHaveBeenCalled();
	});

	it('does not warn in production', () => {
		mode.development = false;
		render({ kind: 'rows' });
		flushSync();
		expect(warn).not.toHaveBeenCalled();
	});
});
