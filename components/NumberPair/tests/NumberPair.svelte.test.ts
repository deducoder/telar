// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import NumberPair from '../NumberPair.svelte';

let mounted: Record<string, unknown> | undefined;

function setup(props: Record<string, unknown> = {}) {
	const { margin, ...values } = props;
	const live = $state({ first: 3, second: 2, ...values });
	mounted = mount(NumberPair, {
		target: document.body,
		props: {
			firstLabel: 'Lleva',
			secondLabel: 'Paga',
			decreaseLabel: 'Menos',
			increaseLabel: 'Más',
			help: 'Paga 2 de cada 3.',
			...(margin === undefined ? {} : { margin }),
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
	it('puts two field steppers side by side with their labels and the help in words under them, inside one field', () => {
		setup();
		expect(steppers()).toHaveLength(2);
		expect(steppers().map((s) => s.querySelector('.t-label')?.textContent)).toEqual(['Lleva', 'Paga']);
		expect(steppers().every((s) => s.querySelector('.t-stepper--field'))).toBe(true);
		expect(inputs()).toEqual(['3', '2']);
		const pair = document.querySelector('.t-pair')!;
		expect(pair.parentElement?.classList.contains('t-field')).toBe(true);
		expect(pair.nextElementSibling?.classList.contains('t-help')).toBe(true);
		expect(pair.nextElementSibling?.textContent).toBe('Paga 2 de cada 3.');
	});

	it('turns off the + of the limited number one below the other, with no error', () => {
		setup({ first: 3, second: 2 });
		expect(button(1, 'Más').disabled).toBe(true);
		expect(document.querySelector('.t-help--error')).toBeNull();
		expect(button(0, 'Más').disabled).toBe(false);
	});

	it('lets the limited number go up until one below the other', () => {
		const live = setup({ first: 4, second: 2 });
		button(1, 'Más').click();
		flushSync();
		expect(live.second).toBe(3);
		expect(button(1, 'Más').disabled).toBe(true);
	});

	it('lowers the other number with the limiting one down to its limit', () => {
		const live = setup({ first: 3, second: 2 });
		button(0, 'Menos').click();
		flushSync();
		expect(live.first).toBe(2);
		expect(live.second).toBe(1);
		expect(inputs()).toEqual(['2', '1']);
	});

	it('does not touch the other number when the limiting one still leaves it inside its limit', () => {
		const live = setup({ first: 5, second: 2 });
		button(0, 'Menos').click();
		flushSync();
		expect(live.first).toBe(4);
		expect(live.second).toBe(2);
	});

	it('keeps the first number from going so low that the second has no value', () => {
		setup({ first: 2, second: 1 });
		expect(button(0, 'Menos').disabled).toBe(true);
	});

	it('lets the product change the margin: with 0 the second can equal the first', () => {
		const live = setup({ first: 3, second: 2, margin: 0 });
		button(1, 'Más').click();
		flushSync();
		expect(live.second).toBe(3);
		expect(button(1, 'Más').disabled).toBe(true);
	});
});
