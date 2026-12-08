import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

const LONG = 'Agregar otro elemento con un nombre largo';
type Place = { left: number; right: number; height: number; center: number };
const measure = async (component: string, width: number, label?: string): Promise<Place> => {
	const page = await openFixture('AddFixture', { width, height: 700, touch: true, props: { component, ...(label ? { label } : {}) } });
	try {
		const add = await page.rect('#below .t-add > .t-btn');
		return { left: Math.round(add.left), right: Math.round(add.right), height: Math.round(add.height), center: Math.round(add.left + add.width / 2) };
	} finally {
		await page.close();
	}
};

for (const theme of behaviorThemes) {
	describe(`AddButton (${theme})`, () => {
		it('measures and centers as the classes alone, also with a long label on a phone of 320', async () => {
			for (const [width, label] of [[390, undefined], [320, LONG]] as const) {
				expect(await measure('yes', width, label)).toEqual(await measure('', width, label));
			}
		});
	});
}
