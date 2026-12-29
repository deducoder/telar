import { describe, expect, it } from 'vitest';
import { asWritten } from './manual/as-written';
import { fresh, propsOf, type Attempt, type Chosen } from './manual/attempt';

const attempts = Object.entries(import.meta.glob<Attempt>('./manual/docs/*/*.ts', { eager: true, import: 'attempt' })).filter(([, attempt]) => attempt);

/** What each function of a control is given: what is typed, how many there are, why a field takes nothing, and what an arrow moves. */
const GIVEN: Record<string, unknown[]> = {
	emptyLabel: ['', 'xyz'],
	countLabel: [0, 1, 4],
	invalidText: ['format', 'decimals', 'min', 'max', 'step'],
	prevLabel: ['month', 'year', 'years'],
	nextLabel: ['month', 'year', 'years']
};
/** The example as it opens, and each option with every other: some functions are only there with two of them. */
const given = (attempt: Attempt) => {
	const start = fresh(attempt);
	const turns = [
		...attempt.picks.flatMap(({ name, options }) => options.map(([one]) => (from: Chosen): Chosen => ({ ...from, pick: { ...from.pick, [name]: one } }))),
		...attempt.toggles.map(({ name }) => (from: Chosen): Chosen => ({ ...from, on: { ...from.on, [name]: true } }))
	];
	return turns.flatMap((one) => turns.map((other) => propsOf(attempt, other(one(start)))));
};
const functions = attempts.flatMap(([file, attempt]) =>
	[...new Map(given(attempt).flatMap((props) => Object.entries(props)).filter(([, value]) => typeof value === 'function' && Object.hasOwn(value, 'toString')).map(([name, run]) => [run as (given: unknown) => unknown, name]))].map(([run, name]) => ({ file, name, run }))
);

describe('the code of a function that a control gives', () => {
	it('is the one it was written with, in the example and in what is copied', () => {
		const run = asWritten((text: string) => `Nada con ${text}`, '(text) => `Nada con ${text}`');
		expect(`${run}`).toBe('(text) => `Nada con ${text}`');
		expect(run('eso')).toBe('Nada con eso');
	});

	it('says the same as the function of the example, with whatever it is given', () => {
		expect(functions.length).toBeGreaterThan(0);
		for (const { file, name, run } of functions) {
			const copied = new Function(`return ${run}`)() as typeof run;
			expect(GIVEN[name], `${file} gives ${name}: say here what it is given`).toBeDefined();
			for (const given of GIVEN[name]) expect(copied(given), `${file} ${name}`).toBe(run(given));
		}
	});
});
