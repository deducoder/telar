// @vitest-environment jsdom
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { forgetDeprecations, mode } from '../../shared/deprecated';
import WideRows from '../WideRows.svelte';

const props = { label: 'Pedidos', cols: '1fr 24px', columns: [{ key: 'name', label: 'Pedido' }], rows: [{ id: 'a', href: '#a', cells: { name: 'Pedido 12' } }] };
const development = mode.development;
const mounted: ReturnType<typeof mount>[] = [];
const draw = () => {
	mounted.push(mount(WideRows, { target: document.body, props }));
	flushSync();
};

afterEach(() => {
	for (const one of mounted.splice(0)) unmount(one);
	mode.development = development;
	forgetDeprecations();
	vi.restoreAllMocks();
});

describe('WideRows, which leaves', () => {
	it('works the same and warns once in development, with its replacement and the version that removes it', () => {
		mode.development = true;
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		draw();
		draw();
		expect(document.querySelectorAll('.t-wrows')).toHaveLength(2);
		expect(warn.mock.calls).toEqual([['WideRows: `WideRows` is deprecated, use `Table`; it is removed in v0.17.0.']]);
	});

	it('says nothing in production', () => {
		mode.development = false;
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		draw();
		expect(warn).not.toHaveBeenCalled();
	});
});
