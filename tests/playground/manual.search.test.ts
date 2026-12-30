import { describe, expect, it } from 'vitest';
import { find } from '../../components/CommandPalette/command-palette';
import { indexOf, type Entry } from './manual/search';
import { sectionsOfManual } from './manual/sections';

const pages = [
	{ path: 'start', title: 'Start', group: 'Start' as const },
	{ path: 'foundations/color-roles', title: 'Color roles', group: 'Foundations' as const },
	{ path: 'foundations/iconography', title: 'Iconography', group: 'Foundations' as const },
	{ path: 'components/selection', title: 'Selection', group: 'Components' as const },
	{ path: 'components/feedback', title: 'Feedback', group: 'Components' as const }
];
const pieces = [
	{ name: 'OptionGroup', title: 'Option group', board: '02 Selection' },
	{ name: 'Empty', title: 'Empty state', board: '07 Feedback' },
	{ name: 'Icon', title: 'Icon', board: '13 Iconography' },
	{ name: 'Orphan', title: 'Orphan', board: '99 Nothing' }
];
const index: Entry[] = indexOf(pages, pieces);

describe('the index of the search of the manual', () => {
	it('has every page and every piece whose board has a page, the piece pointing at the page of its board', () => {
		expect(index.filter((one) => one.kind === 'page').map((one) => one.path)).toEqual(pages.map((one) => one.path));
		const piece = index.find((one) => one.title === 'Option group')!;
		expect(piece).toMatchObject({ kind: 'piece', path: 'components/selection', detail: 'Components · Selection' });
		expect(index.find((one) => one.title === 'Icon')!.path).toBe('foundations/iconography');
		expect(index.some((one) => one.title === 'Orphan')).toBe(false);
	});
});

describe('searching the manual by the name of a piece', () => {
	it('finds a piece by its file name or its title, and shows its page', () => {
		expect(find(index, [], 'optiongroup').map((one) => one.path)).toEqual(['components/selection']);
		expect(find(index, [], 'empty st').map((one) => one.title)).toEqual(['Empty state']);
	});
});

describe('searching the manual by a state', () => {
	it('finds the page of the states by the name of each one', () => {
		const all = indexOf([...pages, { path: 'foundations/states', title: 'States', group: 'Foundations' as const }], pieces, sectionsOfManual());
		for (const name of ['Señalado', 'Presionado', 'Elegido', 'Foco', 'Esperando', 'Apagado', 'Revisando', 'Comprobado']) expect(find(all, [], name)[0]?.path, name).toBe('foundations/states');
	});
});

describe('searching the manual by a status', () => {
	const statuses = { path: 'foundations/statuses', title: 'Statuses', group: 'Foundations' as const };
	const all = indexOf([...pages, statuses], pieces, sectionsOfManual());

	it('finds the page of the statuses by the name of each one, as a person reads it and as the code writes it', () => {
		const names = ['Estados', 'Hecho', 'En curso', 'En espera', 'Programado', 'En pausa', 'Falló', 'Requiere atención', 'Desactivado', 'done', 'running', 'waiting', 'scheduled', 'paused', 'failed', 'attention', 'disabled'];
		for (const name of names) expect(find(all, [], name)[0]?.path, name).toBe('foundations/statuses');
	});

	it('takes who looks for the status symbols to the page of the statuses and no longer to Iconography', () => {
		expect(find(all, [], 'Status symbols').map((one) => `${one.path}#${one.section}`)).toEqual(['foundations/statuses#status-symbols']);
	});
});

describe('searching the manual by a motion family', () => {
	const motion = { path: 'foundations/motion', title: 'Motion', group: 'Foundations' as const };
	const all = indexOf([...pages, motion], pieces, sectionsOfManual());

	it('finds what has no entrance as En su lugar, and no page under the old name of that family', () => {
		expect(find(all, [], 'En su lugar').map((one) => `${one.path}#${one.section}`)).toEqual(['foundations/motion#en-su-lugar']);
		expect(find(all, [], 'Ya está')).toEqual([]);
	});
});
