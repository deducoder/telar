// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import { forgetDeprecations, mode } from '../../shared/deprecated';
import List from '../List.svelte';

const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
let mounted: Record<string, unknown> | undefined;

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	mode.development = true;
	forgetDeprecations();
	warn.mockClear();
});

const draw = (props: Record<string, unknown>) => {
	mounted = mount(List as never, { target: document.body, props: props as never });
	flushSync();
};

describe('the name of a List', () => {
	it('is missed in development', () => {
		draw({});
		expect(warn.mock.calls).toEqual([['List: it needs `title`, or `label` when its title is not seen: without one of them a screen reader does not say what the list is.']]);
	});

	it.each([{ title: 'Mi espacio' }, { label: 'Cuenta' }])('is not missed with %o', (props) => {
		draw(props);
		expect(warn).not.toHaveBeenCalled();
	});

	it('is not asked for in production', () => {
		mode.development = false;
		draw({});
		expect(warn).not.toHaveBeenCalled();
	});
});
