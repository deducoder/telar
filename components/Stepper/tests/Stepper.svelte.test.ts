// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Stepper from '../Stepper.svelte';

let mounted: Record<string, unknown> | undefined;

const texts = {
	decreaseLabel: 'Less',
	increaseLabel: 'More',
	removeLabel: 'Remove',
	label: 'Quantity',
	rangeText: 'From 1 to 10.'
};

function setup(props: Record<string, unknown> = {}) {
	const state = $state({ value: 2, min: 1, max: 10, ...texts, ...props });
	mounted = mount(Stepper, {
		target: document.body,
		props: {
			...texts,
			...props,
			get value() {
				return state.value;
			},
			set value(next: number) {
				state.value = next;
			},
			get min() {
				return state.min;
			},
			get max() {
				return state.max;
			}
		}
	});
	flushSync();
	return state;
}

const stepper = () => document.querySelector('.t-stepper') as HTMLElement;
const less = () => stepper().querySelector(`button[aria-label="Less"], button[aria-label="Remove"]`) as HTMLButtonElement;
const more = () => stepper().querySelector('button[aria-label="More"]') as HTMLButtonElement;
const down = (button: Element) => {
	button.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
	flushSync();
};
const up = (button: Element) => {
	button.dispatchEvent(new MouseEvent('pointerup', { bubbles: true }));
	flushSync();
};

beforeEach(() => vi.useFakeTimers());

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
	vi.useRealTimers();
});

describe('Stepper', () => {
	it('is two buttons and a value that is announced and not typed', () => {
		setup();
		expect(stepper().querySelectorAll('button')).toHaveLength(2);
		const output = stepper().querySelector('output')!;
		expect(output.textContent).toBe('2');
		expect(output.getAttribute('aria-live')).toBe('polite');
		expect(stepper().querySelector('input')).toBeNull();
	});

	it('changes by one with a click on each button', () => {
		const state = setup();
		more().click();
		flushSync();
		expect(state.value).toBe(3);
		less().click();
		less().click();
		flushSync();
		expect(state.value).toBe(1);
	});

	it('turns off less at the minimum and more at the maximum', () => {
		setup({ value: 1 });
		expect(less().disabled).toBe(true);
		expect(more().disabled).toBe(false);
		unmount(mounted!);
		document.body.innerHTML = '';
		setup({ value: 10 });
		expect(more().disabled).toBe(true);
	});

	it('repeats while held: once at once, then after 400 ms, then every 100 ms', () => {
		const state = setup();
		down(more());
		expect(state.value).toBe(3);
		vi.advanceTimersByTime(399);
		expect(state.value).toBe(3);
		vi.advanceTimersByTime(1);
		flushSync();
		expect(state.value).toBe(4);
		vi.advanceTimersByTime(200);
		flushSync();
		expect(state.value).toBe(6);
		up(more());
		vi.advanceTimersByTime(1000);
		flushSync();
		expect(state.value).toBe(6);
	});

	it('stops repeating at the limit', () => {
		const state = setup({ value: 8 });
		down(more());
		vi.advanceTimersByTime(2000);
		flushSync();
		expect(state.value).toBe(10);
		expect(more().disabled).toBe(true);
	});

	it('does not count the click that follows a press', () => {
		const state = setup();
		down(more());
		up(more());
		more().dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
		flushSync();
		expect(state.value).toBe(3);
	});
});

describe('small Stepper', () => {
	it('turns less into remove at 1 when it has a remove action, and removes on the spot without repeating', () => {
		const onremove = vi.fn();
		setup({ variant: 'small', value: 1, onremove });
		expect(stepper().classList.contains('t-stepper--small')).toBe(true);
		expect(less().getAttribute('aria-label')).toBe('Remove');
		expect(less().disabled).toBe(false);
		down(less());
		vi.advanceTimersByTime(1000);
		up(less());
		less().dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
		expect(onremove).toHaveBeenCalledTimes(1);
	});

	it('stops at its minimum with less turned off when it has no remove action', () => {
		setup({ variant: 'small', value: 1, min: 1 });
		expect(less().getAttribute('aria-label')).toBe('Less');
		expect(less().disabled).toBe(true);
		expect(less().querySelector('path')!.getAttribute('d')).toBe('M200-440v-80h560v80H200Z');
	});

	it('keeps less as less above 1 and has no typed number', () => {
		setup({ variant: 'small', value: 3 });
		expect(less().getAttribute('aria-label')).toBe('Less');
		expect(stepper().querySelector('input')).toBeNull();
	});
});

describe('small Stepper that starts at 0', () => {
	it('names the remove action in Spanish when the product passes no text', () => {
		setup({ variant: 'small', value: 1, removeLabel: undefined, onremove: vi.fn() });
		expect(document.querySelector('button')?.getAttribute('aria-label')).toBe('Quitar');
	});

	it('keeps less visible and disabled at 0: it never becomes remove and never emits onremove', () => {
		const onremove = vi.fn();
		setup({ variant: 'small', value: 0, min: 0, max: 2, onremove });
		expect(less().getAttribute('aria-label')).toBe('Less');
		expect(less().disabled).toBe(true);
		less().dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
		down(less());
		up(less());
		expect(onremove).not.toHaveBeenCalled();
		expect(stepper().querySelector('button[aria-label="Remove"]')).toBeNull();
	});

	it('goes up from 0 and back to 0 with less, never to remove', () => {
		const onremove = vi.fn();
		const state = setup({ variant: 'small', value: 0, min: 0, max: 2, onremove });
		more().dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
		flushSync();
		expect(state.value).toBe(1);
		expect(less().disabled).toBe(false);
		expect(less().getAttribute('aria-label')).toBe('Less');
		less().dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
		flushSync();
		expect(state.value).toBe(0);
		expect(less().disabled).toBe(true);
		expect(onremove).not.toHaveBeenCalled();
	});

	it('turns off more at the maximum and announces the text of the product in a polite live region', () => {
		const state = setup({ variant: 'small', value: 1, min: 0, max: 2, maxText: 'Max 2' });
		const region = () => document.querySelector<HTMLElement>('.t-vh[aria-live="polite"]')!;
		expect(region().textContent).toBe('');
		more().dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
		flushSync();
		expect(state.value).toBe(2);
		expect(more().disabled).toBe(true);
		expect(region().textContent).toBe('Max 2');
		less().dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
		flushSync();
		expect(region().textContent).toBe('');
	});

	it('says nothing at the maximum when the product gives no text', () => {
		setup({ variant: 'small', value: 2, min: 0, max: 2 });
		expect(document.querySelector('.t-vh[aria-live="polite"]')).toBeNull();
	});

	it('still starts at 1 and removes there when it has no min, as before', () => {
		setup({ variant: 'small', value: 1, onremove: vi.fn() });
		expect(less().getAttribute('aria-label')).toBe('Remove');
	});
});

describe('field Stepper', () => {
	const input = () => document.querySelector('.t-stepper--field input') as HTMLInputElement;
	const help = () => document.querySelector('.t-help');
	const type = (text: string) => {
		input().value = text;
		input().dispatchEvent(new Event('input', { bubbles: true }));
		input().dispatchEvent(new FocusEvent('blur'));
		flushSync();
	};

	it('has a label, takes the whole width and types the number with a numeric keyboard', () => {
		setup({ variant: 'field' });
		const label = document.querySelector('label.t-label')!;
		expect(label.textContent).toBe('Quantity');
		expect(label.getAttribute('for')).toBe(input().id);
		expect(input().getAttribute('inputmode')).toBe('numeric');
		expect(input().value).toBe('2');
		expect(document.querySelector('output')).toBeNull();
	});

	it('accepts a number inside the range typed in the field', () => {
		const state = setup({ variant: 'field' });
		type('7');
		expect(state.value).toBe(7);
		expect(stepper().classList.contains('is-error')).toBe(false);
	});

	it.each([['15'], ['0'], ['']])('marks an error and says the range when leaving with "%s"', (text) => {
		const state = setup({ variant: 'field' });
		type(text);
		expect(state.value).toBe(2);
		expect(stepper().classList.contains('is-error')).toBe(true);
		expect(help()?.classList.contains('t-help--error')).toBe(true);
		expect(help()?.textContent).toContain('From 1 to 10.');
	});

	it('clears the error with the buttons', () => {
		setup({ variant: 'field' });
		type('99');
		more().click();
		flushSync();
		expect(stepper().classList.contains('is-error')).toBe(false);
		expect(input().value).toBe('3');
	});

	it('says the range in the help at the maximum', () => {
		setup({ variant: 'field', value: 10 });
		expect(help()?.textContent).toContain('From 1 to 10.');
		expect(help()?.classList.contains('t-help--error')).toBe(false);
	});
});

describe('Stepper in a form without script', () => {
	it('puts its current value in a hidden input with its name, and sends it', () => {
		const form = document.body.appendChild(document.createElement('form'));
		const state = $state({ value: 3 });
		mounted = mount(Stepper, {
			target: form,
			props: { ...texts, name: 'qty', get value() { return state.value; }, set value(v: number) { state.value = v; } } as never
		});
		flushSync();
		const hidden = form.querySelector<HTMLInputElement>('input[type="hidden"][name="qty"]')!;
		expect(hidden.value).toBe('3');
		expect(new FormData(form).get('qty')).toBe('3');
		state.value = 5;
		flushSync();
		expect(new FormData(form).get('qty')).toBe('5');
	});

	it('adds nothing without a name', () => {
		setup();
		expect(document.querySelector('input[type="hidden"]')).toBeNull();
	});
});

describe('Stepper by a step or through a list of values', () => {
	it('with step goes to the previous or next multiple, within min and max', () => {
		const state = setup({ value: 5, step: 5, min: 0, max: 20 });
		more().click();
		flushSync();
		expect(state.value).toBe(10);
		state.value = 7;
		flushSync();
		more().click();
		flushSync();
		expect(state.value).toBe(10);
		state.value = 7;
		flushSync();
		less().click();
		flushSync();
		expect(state.value).toBe(5);
	});

	it('with step stops at the ends and turns the end button off', () => {
		const state = setup({ value: 20, step: 5, min: 0, max: 20 });
		expect(more().disabled).toBe(true);
		less().click();
		flushSync();
		expect(state.value).toBe(15);
		state.value = 0;
		flushSync();
		expect(less().disabled).toBe(true);
	});

	it('with values goes to the previous or next of the list and ignores min and max', () => {
		const state = setup({ value: 7, values: [7, 14, 30], min: 1, max: 5 });
		expect(less().disabled).toBe(true);
		more().click();
		flushSync();
		expect(state.value).toBe(14);
		more().click();
		flushSync();
		expect(state.value).toBe(30);
		expect(more().disabled).toBe(true);
		less().click();
		flushSync();
		expect(state.value).toBe(14);
	});

	it('with values and a value that is not in the list goes to the nearest one in that direction', () => {
		const state = setup({ value: 10, values: [7, 14, 30] });
		more().click();
		flushSync();
		expect(state.value).toBe(14);
		state.value = 10;
		flushSync();
		less().click();
		flushSync();
		expect(state.value).toBe(7);
	});
});
