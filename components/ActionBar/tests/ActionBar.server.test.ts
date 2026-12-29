// @vitest-environment node
import { afterAll, describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { BAR, bar, heard, using } from '../../../tests/browser/action-bar';
import { closeHarness } from '../../../tests/browser/harness';
import ActionBarPieceFixture from '../../../tests/browser/fixtures/ActionBarPieceFixture.svelte';

afterAll(closeHarness);

const draw = (props: Record<string, string>) => render(ActionBarPieceFixture, { props }).body;

describe('ActionBar drawn by the server', () => {
	it('is there with its name and its actions, open or closed as the product says', () => {
		const open = draw({ chosen: '1' });
		expect(open).toMatch(/<div class="t-chosenbar is-open" role="group" aria-label="Con lo elegido"[^>]*>/);
		expect(open.match(/class="t-chosenbar-act"/g)).toHaveLength(3);
		expect(open).not.toMatch(/ inert/);
		expect(draw({})).toMatch(/<div class="t-chosenbar" role="group" aria-label="Con lo elegido"[^>]* inert(="")?[^>]*>/);
	});

	it('wakes up in its place, without a movement, and its actions work', () => {
		const said: string[] = [];
		const props = { chosen: '1' };
		return using(
			{
				props,
				prepare: async (raw) => {
					raw.on('console', (message) => void (['warning', 'error'].includes(message.type()) && said.push(message.text())));
					await raw.addInitScript((drawn) => ((window as unknown as { __drawn: string }).__drawn = drawn), draw(props));
				}
			},
			async (page) => {
				expect(said).toEqual([]);
				expect((await page.rect(BAR)).bottom).toBe(820);
				await bar(page).getByRole('button', { name: 'Exportar' }).click();
				expect(await heard(page)).toBe('Exportar');
			}
		);
	});
});
