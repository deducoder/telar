// @vitest-environment node
import { afterAll, describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { closeHarness, openFixture } from '../../../tests/browser/harness';
import ChipGroupFixture from '../../../tests/browser/fixtures/ChipGroupFixture.svelte';

afterAll(closeHarness);

const draw = (props: Record<string, string>) => render(ChipGroupFixture, { props: props as never }).body;

/** The page as the server drew it, once it wakes up. */
async function wake(props: Record<string, string>) {
	const said: string[] = [];
	const page = await openFixture('ChipHydrateFixture', { prepare: async (raw) => void raw.on('console', (message) => ['warning', 'error'].includes(message.type()) && said.push(message.text())) });
	const kept = await page.raw.evaluate(([body, props]) => (window as unknown as { hydrated: (body: string, props: object) => boolean[] }).hydrated(body, props), [draw(props), props] as const);
	return { page, kept, said };
}

describe('ChipGroup drawn by the server', () => {
	it('has its name and each chip whole, on or removed', () => {
		const removed = draw({ list: 'Diseño,Oferta' });
		expect(removed).toMatch(/<section class="t-chips" role="group" aria-label="Etiquetas"/);
		expect(removed.match(/aria-label="Quitar [^"]+"/g)).toEqual(['aria-label="Quitar Diseño"', 'aria-label="Quitar Oferta"']);
		expect(draw({ kind: 'filter', list: 'Activos' })).toMatch(/<button type="button" class="t-pill t-chip" aria-pressed="false"/);
	});

	it('wakes up with the same chips, that filter and are removed as any other', async () => {
		const removed = await wake({ list: 'Diseño,Papelería,Oferta' });
		try {
			expect([removed.kept, removed.said]).toEqual([[true, true, true], []]);
			await removed.page.raw.getByRole('button', { name: 'Quitar Diseño' }).focus();
			await removed.page.raw.keyboard.press('Enter');
			await removed.page.raw.waitForFunction(() => document.querySelectorAll('.t-chip').length === 2);
			expect(await removed.page.raw.evaluate(() => document.activeElement!.getAttribute('aria-label'))).toBe('Quitar Papelería');
		} finally {
			await removed.page.close();
		}
		const filter = await wake({ kind: 'filter', list: 'Activos,Agotados' });
		try {
			expect([filter.kept, filter.said]).toEqual([[true, true], []]);
			await filter.page.raw.getByRole('button', { name: 'Agotados' }).click();
			expect(await filter.page.raw.getByRole('button', { name: 'Agotados', pressed: true }).count()).toBe(1);
		} finally {
			await filter.page.close();
		}
	});
});
