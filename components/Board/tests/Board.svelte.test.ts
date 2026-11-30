// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import Board from '../Board.svelte';

let mounted: Record<string, unknown> | undefined;

// jsdom has no layout: without a width the board shows its three columns.
globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} };

const columns = [
	{ key: 'new', title: 'New', count: 3 },
	{ key: 'doing', title: 'Doing', count: 2 },
	{ key: 'done', title: 'Done', count: 2 }
];
const column = createRawSnippet((key: () => string) => ({ render: () => `<article class="card">${key()}</article>` }));

function setup(props: Record<string, unknown> = {}) {
	mounted = mount(Board, {
		target: document.body,
		props: { columns, label: 'State', column, ...props }
	});
	flushSync();
}

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

describe('Board', () => {
	it('renders t-board with one t-board-col per column, each with its title, its count and its cards', () => {
		setup();
		const board = document.querySelector('.t-board')!;
		expect(board.classList.contains('t-board--one')).toBe(false);
		const cols = Array.from(board.querySelectorAll(':scope > .t-board-col'));
		expect(cols.length).toBe(3);
		expect(cols.map((c) => c.querySelector('h2')?.firstChild?.textContent)).toEqual(['New', 'Doing', 'Done']);
		expect(cols.map((c) => c.querySelector('h2 > .t-badge')?.textContent)).toEqual(['3', '2', '2']);
		expect(cols.map((c) => c.querySelector('div > .card')?.textContent)).toEqual(['new', 'doing', 'done']);
	});

	it('has no segmented control while the three columns fit', () => {
		setup();
		expect(document.querySelector('.t-seg')).toBeNull();
	});
});
