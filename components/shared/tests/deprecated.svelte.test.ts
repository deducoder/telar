// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import { deprecated, forgetDeprecations, mode, warnOnce } from '../deprecated';
import Example from './Example.test.svelte';

let mounted: Record<string, unknown> | undefined;
const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

const draw = (props: { label?: string; text?: string }) => {
	mounted = mount(Example, { target: document.body, props });
	flushSync();
	return document.body.querySelector('p')!.textContent;
};

beforeEach(() => {
	forgetDeprecations();
	warn.mockClear();
});

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
	mode.development = true;
});

describe('a deprecated prop', () => {
	it('works as its replacement and warns once in development, with the replacement and the version that removes it', () => {
		expect(draw({ text: 'Hola' })).toBe('Hola');
		unmount(mounted!);
		expect(draw({ text: 'Hola otra vez' })).toBe('Hola otra vez');
		expect(warn).toHaveBeenCalledTimes(1);
		expect(warn.mock.calls[0][0]).toBe('Example: `text` is deprecated, use `label`; it is removed in v0.10.0.');
	});

	it('does not warn when the product uses the replacement', () => {
		expect(draw({ label: 'Hola' })).toBe('Hola');
		expect(warn).not.toHaveBeenCalled();
	});

	it('does not warn in production', () => {
		mode.development = false;
		expect(draw({ text: 'Hola' })).toBe('Hola');
		expect(warn).not.toHaveBeenCalled();
	});

	it('adds a note after the replacement when the change needs a word more than a name', () => {
		deprecated({ component: 'Example', name: 'Example', replacement: 'Other.actions', note: 'it lives in the header', removedIn: '0.12.0' });
		expect(warn.mock.calls[0][0]).toBe('Example: `Example` is deprecated, use `Other.actions`: it lives in the header; it is removed in v0.12.0.');
	});
});

describe('a deprecated name without one replacement', () => {
	it('says only that it is deprecated and when it is removed, when nothing replaces it', () => {
		deprecated({ component: 'Example', name: 'Example', removedIn: '0.16.0' });
		expect(warn.mock.calls).toEqual([['Example: `Example` is deprecated; it is removed in v0.16.0.']]);
	});

	it('names every replacement when there are two, and writes a list of one as the name alone', () => {
		deprecated({ component: 'Example', name: 'Example', replacement: ['One', 'Two'], removedIn: '0.16.0' });
		deprecated({ component: 'Example', name: 'text', replacement: ['label'], removedIn: '0.16.0' });
		expect(warn.mock.calls).toEqual([
			['Example: `Example` is deprecated, use `One` and `Two`; it is removed in v0.16.0.'],
			['Example: `text` is deprecated, use `label`; it is removed in v0.16.0.']
		]);
	});

	it('names three replacements as a list', () => {
		deprecated({ component: 'Example', name: 'Example', replacement: ['One', 'Two', 'Three'], removedIn: '0.16.0' });
		expect(warn.mock.calls).toEqual([['Example: `Example` is deprecated, use `One`, `Two` and `Three`; it is removed in v0.16.0.']]);
	});
});

describe('a warning of a component', () => {
	it('comes once and only in development, and again when the tests forget it', () => {
		mode.development = false;
		warnOnce('Example', 'it needs a name.');
		expect(warn).not.toHaveBeenCalled();
		mode.development = true;
		for (let turn = 0; turn < 2; turn++) warnOnce('Example', 'it needs a name.');
		expect(warn.mock.calls).toEqual([['Example: it needs a name.']]);
		forgetDeprecations();
		warnOnce('Example', 'it needs a name.');
		expect(warn).toHaveBeenCalledTimes(2);
	});
});
