// @vitest-environment node
import { render } from 'svelte/server';
import { afterAll, describe, expect, it } from 'vitest';
import ListRowsFixture from '../../../tests/browser/fixtures/ListRowsFixture.svelte';
import { closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

const draw = (props: Record<string, string>) => render(ListRowsFixture, { props: props as never }).body;

/** The page as the server drew it, once it wakes up. */
async function wake(props: Record<string, string>) {
	const said: string[] = [];
	const page = await openFixture('ListHydrateFixture', { prepare: async (raw) => void raw.on('console', (message) => ['warning', 'error'].includes(message.type()) && said.push(message.text())) });
	const kept = await page.raw.evaluate(([body, props]) => (window as unknown as { hydrated: (body: string, props: object) => boolean[] }).hydrated(body, props), [draw(props), props] as const);
	return { page, kept, said };
}

describe('List drawn by the server', () => {
	it('has its name, its rows in a list, where each one leads and what could not be saved, before anything runs', () => {
		const mixed = draw({ kind: 'mixed', title: 'Mi espacio' });
		const id = /<h3 class="t-list-title" id="([^"]+)"/.exec(mixed)![1];
		expect(mixed).toContain(`aria-labelledby="${id}"`);
		expect(mixed).toMatch(/<li>(<!--.*?-->)*<a class="t-dl-row" href="#perfil"/);
		expect(draw({ kind: 'select', error: 'No se guardó.' })).toMatch(/t-line-error is-on"[^>]*role="status".*?No se guardó\./s);
	});

	it('wakes up with the same rows, whatever each one is, and says nothing in the console', async () => {
		for (const [props, rows] of [[{ kind: 'mixed', title: 'Mi espacio' }, 5], [{ kind: 'switch' }, 5], [{ kind: 'select', error: 'No se guardó.' }, 3], [{ kind: 'end' }, 4]] as const) {
			const { page, kept, said } = await wake(props);
			try {
				expect([kept.length >= rows, kept.every(Boolean), said], props.kind).toEqual([true, true, []]);
			} finally {
				await page.close();
			}
		}
	});
});

describe('a List in a layer', () => {
	it.each([['sheet', ''], ['dialog', ''], ['sheet', '1'], ['dialog', '1']])('is a list of its own in a %s that a row opens: only what is written in a list is a row of it (written in the list of the row: %o)', async (layer, within) => {
		const page = await openFixture('ListInLayersFixture', { width: 390, height: 844, props: { layer, within } });
		try {
			await page.raw.getByRole('button', { name: 'Avisos' }).click();
			const inside = page.raw.getByRole('dialog');
			await inside.waitFor();
			await page.settled();
			expect(await inside.getByRole('list', { name: 'Avisos' }).locator(':scope > li').count()).toBe(3);
			expect(await inside.getByRole('list', { name: 'Dentro' }).locator(':scope > li').count()).toBe(2);
			expect(await inside.locator('.t-line', { hasText: 'Suelto' }).evaluate((one) => one.closest('li'))).toBeNull();
			expect(await inside.locator('li:not(ul > li)').count()).toBe(0);
			// Its rows are written where its title is
			const starts = await inside.getByRole('list', { name: 'Avisos' }).evaluate((list) => [list.previousElementSibling!, ...list.querySelectorAll(':scope > li > * > :first-child')].map((one) => Math.round(one.getBoundingClientRect().left)));
			expect(starts).toHaveLength(4);
			expect(new Set(starts).size).toBe(1);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
		} finally {
			await page.close();
		}
	});

	it('does not take for its rows what is in the side panel of one of them', async () => {
		const page = await openFixture('ListInLayersFixture', { width: 1280, height: 844, props: { layer: 'panel', within: '1' } });
		try {
			await page.raw.getByRole('button', { name: 'Avisos' }).click();
			await page.settled();
			expect(await page.raw.locator('.t-line', { hasText: 'Suelto' }).evaluate((one) => one.closest('li'))).toBeNull();
			expect(await page.raw.locator('li:not(ul > li)').count()).toBe(0);
		} finally {
			await page.close();
		}
	});
});
