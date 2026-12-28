// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import Choice from '../../Choice/Choice.svelte';
import { forgetDeprecations } from '../../shared/deprecated';
import Sheet from '../Sheet.svelte';

const snippet = (html: string) => createRawSnippet(() => ({ render: () => html }));
const children = snippet('<p>Content</p>');
const base = { open: true, title: 'Details', closeLabel: 'Close', children };
let mounted: Record<string, unknown>[] = [];
const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

const draw = (props: Record<string, unknown>, piece: unknown = Sheet) => {
	mounted.push(mount(piece as typeof Sheet, { target: document.body, props: props as never }));
	flushSync();
};
const said = () => warn.mock.calls.map(([text]) => text as string).filter((text) => text.includes('deprecated') && text.startsWith('Sheet'));

/** A window of that width, for the queries of a media. */
const window_ = (width: number) => vi.stubGlobal('matchMedia', (query: string) => ({ matches: width >= Number(/min-width: (\d+)px/.exec(query)?.[1] ?? Infinity), media: query, addEventListener() {}, removeEventListener() {} }));

beforeEach(() => {
	forgetDeprecations();
	warn.mockClear();
	vi.stubGlobal('matchMedia', (query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }));
});
afterEach(() => {
	for (const one of mounted) void unmount(one);
	mounted = [];
	document.body.innerHTML = '';
	vi.unstubAllGlobals();
});

describe('the forms of Sheet that stay', () => {
	it('says nothing with a title and a close, nor with zones', () => {
		draw({ ...base, busy: true, footer: children, beforeclose: () => false });
		draw({ open: true, label: 'Edit', header: snippet('<h2>Edit</h2>'), footer: children, children });
		expect(said()).toEqual([]);
	});

	it('says nothing to a product whose Choice draws the check', () => {
		const options = Array.from({ length: 8 }, (_, at) => ({ value: `${at}`, label: `Option ${at}` }));
		draw({ label: 'Fruit', options, value: null }, Choice);
		document.querySelector<HTMLElement>('[aria-haspopup="dialog"]')!.click();
		flushSync();
		expect(document.querySelector('.t-sheet-head [type="submit"]')).not.toBeNull();
		expect(said()).toEqual([]);
	});
});

describe('Sheet in a window of any width', () => {
	it.each([390, 1023, 1024, 1440])('is the sheet of a phone at %s, and says nothing', (width) => {
		window_(width);
		draw(base);
		draw({ open: true, label: 'Edit', header: snippet('<h2>Edit</h2>'), footer: children, children });
		expect(document.querySelectorAll('.t-sheet--stage').length).toBeGreaterThan(0);
		expect(warn).not.toHaveBeenCalled();
	});
});
