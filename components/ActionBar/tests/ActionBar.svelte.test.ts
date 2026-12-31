// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import Fixture from '../../../tests/browser/fixtures/ActionBarPieceFixture.svelte';
import { forgetDeprecations } from '../../shared/deprecated';

let mounted: Record<string, unknown> | undefined;

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
	forgetDeprecations();
	vi.restoreAllMocks();
});

describe('ActionBar with four actions or more', () => {
	it('says in development that the text of «Más» is missing, once and only with four actions or more', () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		const warned = (names: string) => {
			forgetDeprecations();
			warn.mockClear();
			mounted = mount(Fixture, { target: document.body, props: { names, chosen: '1', more: '' } });
			flushSync();
			expect(document.querySelector('.t-chosenbar')!.classList.contains('is-open')).toBe(true);
			unmount(mounted);
			mounted = undefined;
			return warn.mock.calls.map(([said]) => String(said));
		};
		expect(warned('Exportar,Archivar,Eliminar')).toEqual([]);
		const said = warned('Exportar,Archivar,Duplicar,Eliminar');
		expect(said).toHaveLength(1);
		expect(said[0]).toMatch(/^ActionBar: .*`moreLabel`/);
	});
});
