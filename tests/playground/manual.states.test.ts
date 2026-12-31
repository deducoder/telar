import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import tokens from '../../tokens/tokens.json';
import type { Attempt } from './manual/attempt';
import { apart } from './manual/states/apart';
import { pieces, statesOf, still, within } from './manual/states/pieces';
import { stateNames, states } from './manual/states/states';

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

describe('what the page of the states tells', () => {
	const written = (name: string) => {
		const { value } = tokens.states.amounts.find((one) => one.name === name)!;
		return typeof value === 'number' ? `${value * 100} %` : value.replace('%', ' %');
	};

	it('has the amounts of the tokens', () => {
		expect(states.Señalado.changes).toContain(written('hover'));
		expect(states.Presionado.changes).toContain(written('press'));
		expect(states.Elegido.changes).toContain(written('selected'));
		expect(states.Apagado.changes).toContain(written('disabled'));
		expect(states.Foco.changes).toContain(tokens.states.focus.width.replace('px', ''));
		for (const [title, ...names] of [['Un botón lleno', 'strong-hover', 'strong-press'], ['Quitar algo, sin relleno', 'danger-hover', 'danger-press'], ['Lo ya elegido y lleno', 'strong-hover', 'strong-press'], ['El botón que sale al deslizar', 'strong-hover', 'strong-press']]) for (const name of names) expect(apart.find((one) => one.title === title)!.what, name).toContain(written(name));
	});

	it('says what changes and why of every exception, and of a piece that is there', () => {
		for (const one of apart) {
			expect(one.what.length, one.title).toBeGreaterThan(10);
			expect(one.why.length, one.title).toBeGreaterThan(10);
			expect(one.pieces.filter((key) => !pieces[key]), one.title).toEqual([]);
			expect(one.pieces.length, one.title).toBeGreaterThan(0);
			expect(one.states.length, one.title).toBeGreaterThan(0);
		}
	});

	const root = fileURLToPath(new URL('../../components/', import.meta.url));
	const components = readdirSync(root).filter((name) => /^[A-Z]/.test(name));
	const drawnOf = (component: string) => Object.entries(pieces).filter(([, { of }]) => of === component);

	it('has a place for every component of Telar: drawn, made of a piece that is, or only looked at', () => {
		expect(components.length).toBeGreaterThan(70);
		const places = (name: string) => [drawnOf(name).length > 0, name in within, still.includes(name)].filter(Boolean).length;
		expect(components.filter((name) => places(name) !== 1)).toEqual([]);
		for (const [name, keys] of Object.entries(within)) expect(keys.filter((key) => !pieces[key]), name).toEqual([]);
		expect([...Object.keys(within), ...still].filter((name) => !components.includes(name))).toEqual([]);
	});

	it('draws every state that the props of a component give', () => {
		const missing = components.filter((name) => drawnOf(name).length).flatMap((name) => {
			const props = [...readFileSync(`${root}${name}/README.md`, 'utf8').matchAll(/^\| `(\w+)` \|/gm)].map(([, prop]) => prop);
			const has = drawnOf(name).flatMap(([, piece]) => Object.keys(statesOf(piece, attempts.find((one) => piece.file?.endsWith(`/try-${one.name}`))?.attempt.states).has));
			return props.filter((prop) => prop in GIVEN && !has.includes(GIVEN[prop])).map((prop) => `${name}: ${prop}`);
		});
		expect(missing).toEqual([]);
	});

	/** What a component marks as chosen and is not the state of the list, with its reason. */
	const NOT_CHOSEN: Record<string, string> = {
		'chip-x': 'it is taken away, not chosen',
		grip: 'its aria-pressed says that the row is lifted',
		card: 'its aria-current only tells a screen reader that its detail is open',
		'menu-removes': 'it deletes: what is chosen is an option',
		breadcrumbs: 'the page where one is has no link',
		autocomplete: 'the field holds what was written; what is chosen is an option',
		'option-found': 'its aria-selected is where the keyboard is',
		slider: 'its list of options is only for a page without scripts',
		select: 'the field says what was chosen; what is chosen is an option'
	};
	it('draws as chosen every piece that can be', () => {
		const chooses = components.filter((name) => readdirSync(`${root}${name}`).some((file) => file.endsWith('.svelte') && /aria-(pressed|checked|current|selected)|type="(checkbox|radio)"|<option/.test(readFileSync(`${root}${name}/${file}`, 'utf8'))));
		const never = chooses.flatMap(drawnOf).filter(([, piece]) => !statesOf(piece, attempts.find((one) => piece.file?.endsWith(`/try-${one.name}`))?.attempt.states).has.Elegido).map(([key]) => key);
		expect(never.sort()).toEqual(Object.keys(NOT_CHOSEN).sort());
	});

	it('says why a piece does not answer the pointer or the keyboard', () => {
		const silent = Object.entries(pieces).flatMap(([key, piece]) => {
			const { has } = statesOf(piece, attempts.find((one) => piece.file?.endsWith(`/try-${one.name}`))?.attempt.states);
			return (['Señalado', 'Presionado', 'Foco'] as const).filter((state) => !has[state] && !apart.some((one) => one.pieces.includes(key) && one.states.includes(state))).map((state) => `${key}: ${state}`);
		});
		expect(silent).toEqual([]);
	});

	it('has every piece whose page draws its states, but the bar of a screen and the list of sections, which answer as pieces in it, and the ones it draws by hand', () => {
		const byHand = ['breadcrumbs', 'pagination', 'tabs', 'tab-bar', 'side-nav'];
		const answers = attempts.filter(({ attempt }) => attempt.states?.rows.some(({ name }) => name !== 'Reposo' && stateNames.includes(name as (typeof stateNames)[number])));
		const drawn = Object.values(pieces).flatMap(({ file }) => (file ? [file.replace(/^.*try-/, '')] : []));
		expect(within.OnThisPage).toEqual(['side-nav']);
		expect(answers.map(({ name }) => name).filter((name) => !drawn.includes(name)).sort()).toEqual(['app-bar', 'on-this-page', ...byHand].sort());
		// By hand, this page draws what a table cannot: the route on a phone, where it is hidden, and one link of the pages or one tab, apart from the chosen one
		for (const name of byHand) expect(Object.keys(pieces[name].also!), name).toEqual(expect.arrayContaining(['Señalado', 'Presionado', 'Foco']));
	});

	it('takes the column that the table of the piece has', () => {
		for (const [key, piece] of Object.entries(pieces)) {
			if (!piece.file) continue;
			const table = attempts.find(({ name }) => piece.file!.endsWith(`/try-${name}`))!.attempt.states;
			expect(table?.forms.map(({ name }) => name), key).toContain(piece.form);
			expect(Object.keys(statesOf(piece, table).has).length, key).toBeGreaterThan(3);
		}
	});
});

describe('a Notice that waits', () => {
	it('is not told apart from the list, which it follows', () => {
		expect(pieces.notice.also?.Esperando).toEqual({ props: { busy: true } });
		expect(apart.filter((one) => one.pieces.includes('notice') && one.states.includes('Esperando'))).toEqual([]);
	});
});
