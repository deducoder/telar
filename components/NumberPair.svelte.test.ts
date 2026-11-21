// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import NumberPair from './NumberPair.svelte';

let mounted: Record<string, unknown> | undefined;
const state = { first: 3, second: 2 };

function setup(props: Record<string, unknown> = {}) {
	const live = $state({ first: 3, second: 2, ...props });
	mounted = mount(NumberPair, {
		target: document.body,
		props: {
			firstLabel: 'Lleva',
			secondLabel: 'Paga',
			decreaseLabel: 'Menos',
			increaseLabel: 'Más',
			help: 'Paga 2 de cada 3.',
			get first() {
				return live.first;
			},
			set first(v: number) {
				live.first = v;
			},
			get second() {
				return live.second;
			},
			set second(v: number) {
				live.second = v;
			}
		} as never
	});
	flushSync();
	Object.assign(state, live);
	return live;
}

const steppers = () => [...document.querySelectorAll('.t-pair > .t-field')];
const inputs = () => steppers().map((s) => s.querySelector('input')!.value);
const button = (stepper: number, label: string) => steppers()[stepper].querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!;

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('NumberPair', () => {
	it('puts two field steppers side by side with their labels and the help in words under them', () => {
		setup();
		expect(steppers()).toHaveLength(2);
		expect(steppers().map((s) => s.querySelector('.t-label')?.textContent)).toEqual(['Lleva', 'Paga']);
		expect(steppers().every((s) => s.querySelector('.t-stepper--field'))).toBe(true);
		expect(inputs()).toEqual(['3', '2']);
		expect(document.querySelector('.t-pair + .t-help')?.textContent).toBe('Paga 2 de cada 3.');
	});

	it('turns off the + of the limited number at its limit, with no error', () => {
		setup({ first: 3, second: 3 });
		expect(button(1, 'Más').disabled).toBe(true);
		expect(document.querySelector('.t-help--error')).toBeNull();
		expect(button(0, 'Más').disabled).toBe(false);
	});

	it('lets the limited number go up until it reaches the other', () => {
		const live = setup({ first: 3, second: 2 });
		button(1, 'Más').click();
		flushSync();
		expect(live.second).toBe(3);
		expect(button(1, 'Más').disabled).toBe(true);
	});

	it('lowers the other number with the limiting one down to its limit', () => {
		const live = setup({ first: 3, second: 3 });
		button(0, 'Menos').click();
		flushSync();
		expect(live.first).toBe(2);
		expect(live.second).toBe(2);
		expect(inputs()).toEqual(['2', '2']);
	});

	it('does not touch the other number when the limiting one still leaves it inside its limit', () => {
		const live = setup({ first: 4, second: 2 });
		button(0, 'Menos').click();
		flushSync();
		expect(live.first).toBe(3);
		expect(live.second).toBe(2);
	});
});
