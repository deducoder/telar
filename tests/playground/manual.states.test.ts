import { describe, expect, it } from 'vitest';
import type { Attempt } from './manual/attempt';

const attempts = Object.entries(import.meta.glob<Attempt>('./manual/docs/*/try-*.ts', { eager: true, import: 'attempt' })).map(([file, attempt]) => ({ name: file.replace(/^.*\/try-|\.ts$/g, ''), attempt }));

/** The name of the list of states for what a row of a table holds or gives. */
const HELD: Record<string, string> = { 'is-hover': 'Señalado', 'is-active': 'Presionado', 'is-focus': 'Foco', 'is-error': 'Error' };
const GIVEN: Record<string, string> = { error: 'Error', checking: 'Revisando', success: 'Comprobado', busy: 'Esperando', disabled: 'Apagado' };

describe('the names of the states in the manual', () => {
	it('are the ones of the list in the table of states of every component', () => {
		const rows = attempts.flatMap(({ name, attempt }) => (attempt.states?.rows ?? []).map((row) => ({ at: `${name}: ${row.name}`, row, wanted: row.held ? HELD[row.held] : GIVEN[Object.keys(row.props ?? {}).find((prop) => prop in GIVEN)!] })));
		expect(rows.filter(({ wanted }) => wanted).length).toBeGreaterThan(70);
		expect(rows.filter(({ row, wanted }) => wanted && row.name !== wanted).map(({ at, wanted }) => `${at} is ${wanted}`)).toEqual([]);
	});

	it('have no other word in a table nor in a control', () => {
		const names = attempts.flatMap(({ name, attempt }) => [...(attempt.states?.rows ?? []), ...(attempt.states?.forms ?? []), ...attempt.picks, ...attempt.toggles, ...attempt.picks.flatMap(({ options }) => options.map(([one]) => ({ name: one })))].map((one) => `${name}: ${one.name}`));
		expect(names.filter((one) => /desactivad|deshabilitad|correct[oa]$|hover|pressed|focus|disabled|default|encima$|: espera$/i.test(one) && !/arrastrar/.test(one))).toEqual([]);
	});
});
