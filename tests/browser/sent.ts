import type { Page } from 'playwright';

/**
 * Comes back when every form the page had already sent has reached the test: it sends one more, from a frame apart so it cancels
 * none, and waits for it. A page that is quiet may have a request still on its way, which depends on the browser and not on it.
 */
export async function allSent(page: Page): Promise<void> {
	const last = '**/last-form';
	await page.route(last, (route) => route.fulfill({ status: 204 }));
	const arrives = page.waitForRequest(last);
	await page.evaluate(() => {
		const frame = Object.assign(document.createElement('iframe'), { name: 'last-form', hidden: true });
		const form = Object.assign(document.createElement('form'), { method: 'post', action: '/last-form', target: 'last-form', hidden: true });
		document.body.append(frame, form);
		form.submit();
		form.remove();
	});
	await arrives;
	await page.unroute(last);
	await page.evaluate(() => document.querySelector('iframe[name="last-form"]')!.remove());
}
