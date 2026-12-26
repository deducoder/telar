import { afterAll, describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { closeBare, sentWithoutScript } from '../../../tests/browser/bare';
import { closeHarness, openFixture } from '../../../tests/browser/harness';
import CodeInputFormFixture from '../../../tests/browser/fixtures/CodeInputFormFixture.svelte';

afterAll(async () => {
	await closeBare();
	await closeHarness();
});

describe('a code in a form', () => {
	it('without JavaScript is sent once, as it is typed', async () => {
		const sent = await sentWithoutScript(render(CodeInputFormFixture).body, (page) => page.getByLabel('Código').fill('AB12'));
		expect(sent).toEqual([['code', 'AB12']]);
	});

	it('with JavaScript is sent once, in capitals and only with the characters it takes', async () => {
		const page = await openFixture('CodeInputFormFixture');
		try {
			await page.raw.getByLabel('Código').pressSequentially('a-b12');
			expect(await page.evaluate<[string, string][]>(`[...new FormData(document.querySelector('form'))]`)).toEqual([['code', 'AB12']]);
		} finally {
			await page.close();
		}
	});
});
