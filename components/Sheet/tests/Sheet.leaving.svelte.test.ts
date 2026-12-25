// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import Choice from '../../Choice/Choice.svelte';
import SidePanel from '../../SidePanel/SidePanel.svelte';
import { forgetDeprecations, mode } from '../../shared/deprecated';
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

beforeEach(() => {
	forgetDeprecations();
	warn.mockClear();
	vi.stubGlobal('matchMedia', (query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }));
});
afterEach(() => {
	mode.development = true;
	for (const one of mounted) void unmount(one);
	mounted = [];
	document.body.innerHTML = '';
	vi.unstubAllGlobals();
});

describe('the forms of Sheet that leave in v0.16.0', () => {
	const share = { icon: 'M0 0', label: 'Share', onclick: () => {} };
	it.each([
		['doneLabel', { doneLabel: 'Save', doneName: 'Save the dish', doneDisabled: true, onsubmit: () => {} }, '`header`, `children` and `footer`', '.t-sheet-head [type="submit"][aria-label="Save the dish"][aria-disabled="true"]'],
		['headAction', { headAction: share }, '`header`', '.t-sheet-head [aria-label="Share"]'],
		['subtitle', { subtitle: 'Step 2' }, '`header`', '.t-sheet-head > div > span'],
		['dirty', { dirty: false, discardTitle: 'Discard?' }, '`beforeclose` and `Dialog`', '.t-sheet-head']
	])('works with `%s` and says once, in development, that it leaves and what to use', (name, props, use, drawn) => {
		draw({ ...base, ...props });
		draw({ ...base, ...props });
		expect(said()).toEqual([`Sheet: \`${name}\` is deprecated, use ${use}; it is removed in v0.16.0.`]);
		expect(document.querySelector(drawn)).not.toBeNull();
	});

	it('says nothing in production', () => {
		mode.development = false;
		draw({ ...base, doneLabel: 'Save', onsubmit: () => {}, subtitle: 'Step 2', dirty: true });
		draw({ ...base, headAction: share });
		expect(warn).not.toHaveBeenCalled();
	});

	it('says nothing with a title and a close, nor with zones', () => {
		draw({ ...base, busy: true, footer: children, beforeclose: () => false });
		draw({ open: true, label: 'Edit', header: snippet('<h2>Edit</h2>'), footer: children, children });
		expect(said()).toEqual([]);
	});

	it('says nothing to a product whose Choice or SidePanel draws the check or the subtitle', () => {
		const options = Array.from({ length: 8 }, (_, at) => ({ value: `${at}`, label: `Option ${at}` }));
		draw({ label: 'Fruit', options, value: null }, Choice);
		document.querySelector<HTMLElement>('[aria-haspopup="dialog"]')!.click();
		flushSync();
		expect(document.querySelector('.t-sheet-head [type="submit"]')).not.toBeNull();
		draw({ title: 'Detail', time: '10:30', label: 'Detail', optionsLabel: 'Options', viewLabel: 'View', closeLabel: 'Close', open: true, children }, SidePanel);
		expect(document.querySelector('.t-sheet--detail .t-sheet-head')).not.toBeNull();
		expect(said()).toEqual([]);
	});
});
