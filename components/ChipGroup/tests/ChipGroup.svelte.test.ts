// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync, mount, tick, unmount } from 'svelte';
import ChipGroupFixture from '../../../tests/browser/fixtures/ChipGroupFixture.svelte';

let mounted: Record<string, unknown> | undefined;

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
});

// As in the tests of a product: a page that draws nothing has no animations and no media queries
describe('ChipGroup in a page that draws nothing', () => {
	it('takes a chip away at once, tells its product and takes the focus to the next X', async () => {
		mounted = mount(ChipGroupFixture, { target: document.body, props: { list: 'Diseño,Oferta' } });
		flushSync();
		const x = document.querySelector<HTMLButtonElement>('[aria-label="Quitar Diseño"]')!;
		x.focus();
		x.click();
		flushSync();
		await tick();
		expect([...document.querySelectorAll('.t-chip-label')].map((one) => one.textContent)).toEqual(['Oferta']);
		expect(document.querySelector<HTMLElement>('.telar')!.dataset.told).toBe('Diseño');
		expect(document.activeElement!.getAttribute('aria-label')).toBe('Quitar Oferta');
	});
});
