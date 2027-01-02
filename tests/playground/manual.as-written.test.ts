import { describe, expect, it } from 'vitest';
import { codeSaid, fresh, propsOf, written, type Attempt, type Chosen } from './manual/attempt';

const attempts = Object.entries(import.meta.glob<Attempt>('./manual/docs/*/*.ts', { eager: true, import: 'attempt' })).filter(([, attempt]) => attempt);

/** What each function of a control is given, one list for each time when it takes several: what is typed, how many there are, why a field takes nothing, and what an arrow moves. */
const GIVEN: Record<string, unknown[]> = {
	valueText: [[20]],
	count: [[0, 40], [12, undefined]],
	errorLine: [[2, 'Falta el nombre.']],
	announce: [[{ name: 'Sol' }, 2, 4]],
	beforeclose: [[]],
	label: [[12]],
	onactivate: [[]],
	openLabel: ['Guías'],
	position: [[2, 5]],
	href: [[4]],
	pageLabel: [[4]],
	emptyLabel: ['', 'xyz'],
	noResultsLabel: ['cobro'],
	countLabel: [[0, 5], [1, 5], [4, 5]],
	rowActions: [{ id: 'uno' }],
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
	[...new Map(given(attempt).flatMap((props) => Object.entries(props)).filter(([, value]) => typeof value === 'function' && codeSaid(value)).map(([name, run]) => [run as (...given: unknown[]) => unknown, name]))].map(([run, name]) => ({ file, name, run, names: attempt.names ?? {} }))
);

describe('the code of a function that a control gives', () => {
	it('is the one it was written with, in the example and in what is copied', () => {
		const run = written('(text) => `Nada con ${text}`', (text: string) => `Nada con ${text}`);
		expect(codeSaid(run)).toBe('(text) => `Nada con ${text}`');
		expect(run('eso')).toBe('Nada con eso');
	});

	it('says the same as the function of the example, with whatever it is given', () => {
		expect(functions.length).toBeGreaterThan(0);
		for (const { file, name, run, names } of functions) {
			const copied = new Function(...Object.keys(names), `return ${codeSaid(run)}`)(...Object.values(names)) as typeof run;
			expect(GIVEN[name], `${file} gives ${name}: say here what it is given`).toBeDefined();
			for (const given of GIVEN[name]) expect(copied(...[given].flat()), `${file} ${name}`).toStrictEqual(run(...[given].flat()));
		}
	});
});
