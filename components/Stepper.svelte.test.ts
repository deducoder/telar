// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Stepper from './Stepper.svelte';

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
	it('turns less into remove at 1 and removes on the spot, without repeating', () => {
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

	it('keeps less as less above 1 and has no typed number', () => {
		setup({ variant: 'small', value: 3 });
		expect(less().getAttribute('aria-label')).toBe('Less');
		expect(stepper().querySelector('input')).toBeNull();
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
