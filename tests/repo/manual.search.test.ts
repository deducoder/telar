import { describe, expect, it } from 'vitest';
import { find } from '../../components/CommandPalette/command-palette';
import { indexOf, type Entry } from './playground/manual/search';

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
