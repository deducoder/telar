// @vitest-environment jsdom
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { forgetDeprecations, mode } from '../../shared/deprecated';
import Upload from '../Upload.svelte';

const props = { accept: 'image/*', emptyLabel: 'Agregar', editLabel: 'Cambiar', editAriaLabel: 'Cambiar foto', chooseAnotherLabel: 'Elegir otra', removeLabel: 'Quitar', progressLabel: 'Subiendo', rejectedText: 'No es una foto' };
const development = mode.development;
const mounted: ReturnType<typeof mount>[] = [];
const draw = () => {
	mounted.push(mount(Upload, { target: document.body, props }));
	flushSync();
};

afterEach(() => {
	for (const one of mounted.splice(0)) unmount(one);
	mode.development = development;
	forgetDeprecations();
	vi.restoreAllMocks();
});

describe('Upload, which leaves', () => {
	it('works the same and warns once in development, with its replacement and the version that removes it', () => {
		mode.development = true;
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		draw();
		draw();
		expect(document.querySelectorAll('.t-upload')).toHaveLength(2);
		expect(warn.mock.calls).toEqual([['Upload: `Upload` is deprecated, use `FileUpload`: with `photo`; `href` has no replacement; it is removed in v0.17.0.']]);
	});

	it('says nothing in production', () => {
		mode.development = false;
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		draw();
		expect(warn).not.toHaveBeenCalled();
	});
});
