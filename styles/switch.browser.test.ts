import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;

const thumb = (id: string) => `(() => {
	const style = getComputedStyle(document.querySelector('#${id}'), '::after');
	return { transform: style.transform, origin: style.transformOrigin, property: style.transitionProperty, duration: style.transitionDuration, curve: style.transitionTimingFunction };
})()`;
const read = (page: Page, id: string) =>
	page.raw.evaluate(thumb(id)) as Promise<{ transform: string; origin: string; property: string; duration: string; curve: string }>;

async function press(page: Page, id: string) {
	const box = await page.rect(`#${id}`);
	await page.raw.mouse.move(box.left + box.width / 2, box.top + box.height / 2);
	await page.raw.mouse.down();
}

describe('switch thumb', () => {
	it('moves with the spring in 400 ms', async () => {
		const page = await openFixture('SwitchFixture', { width: 360, height: 200 });
		try {
			const off = await read(page, 'off');
			expect(off.property).toContain('transform');
			expect(off.duration.split(', ')[0]).toBe('0.4s');
			expect(off.curve.startsWith('linear(')).toBe(true);
		} finally {
			await page.close();
		}
	});

	for (const theme of behaviorThemes) {
		it(`stretches to 125 % of its width from the side it leaves while it is pressed (${theme})`, async () => {
			const page = await openFixture('SwitchFixture', { width: 360, height: 200, theme });
			try {
				await press(page, 'off');
				await page.raw.waitForFunction(() => getComputedStyle(document.querySelector('#off')!, '::after').transform.startsWith('matrix(1.25,'));
				expect((await read(page, 'off')).origin).toBe('0px 12px');
				await page.raw.mouse.up();
				await page.raw.mouse.move(0, 0);
				await press(page, 'on');
				await page.raw.waitForFunction(() => getComputedStyle(document.querySelector('#on')!, '::after').transform.startsWith('matrix(1.25, 0, 0, 1, 20,'));
				expect((await read(page, 'on')).origin).toBe('24px 12px');
			} finally {
				await page.close();
			}
		});
	}

	it('does not stretch a switch that is off the table', async () => {
		const page = await openFixture('SwitchFixture', { width: 360, height: 200 });
		try {
			await press(page, 'blocked');
			await page.raw.waitForTimeout(450);
			expect((await read(page, 'blocked')).transform).toBe('none');
		} finally {
			await page.close();
		}
	});

	it('neither stretches nor bounces when the person asks for less motion', async () => {
		const page = await openFixture('SwitchFixture', { width: 360, height: 200, reducedMotion: true });
		try {
			await press(page, 'off');
			await page.raw.waitForTimeout(450);
			expect((await read(page, 'off')).transform).toBe('none');
			await page.raw.mouse.up();
			await page.raw.mouse.move(0, 0);
			await press(page, 'on');
			await page.raw.waitForTimeout(450);
			expect((await read(page, 'on')).transform).toBe('matrix(1, 0, 0, 1, 20, 0)');
		} finally {
			await page.close();
		}
	});
});
