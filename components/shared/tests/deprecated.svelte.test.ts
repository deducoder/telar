// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import { forgetDeprecations, mode } from '../deprecated';
import DeprecatedExample from './DeprecatedExample.svelte';

let mounted: Record<string, unknown> | undefined;
const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

const draw = (props: { label?: string; text?: string }) => {
	mounted = mount(DeprecatedExample, { target: document.body, props });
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
});
