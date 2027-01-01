import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { chromium, webkit, type Browser } from 'playwright';
import { closeHarness, currentEngine, openFixture } from '../../../tests/browser/harness';
import { allSent } from '../../../tests/browser/sent';
import DialogTaskFixture from '../../../tests/browser/fixtures/DialogTaskFixture.svelte';

let bare: Browser | undefined;
afterAll(async () => {
	await bare?.close();
	await closeHarness();
});

/** The fields of a body sent as `multipart/form-data`. */
const sent = (post: string) => Object.fromEntries([...post.matchAll(/name="([^"]+)"\r\n\r\n([\s\S]*?)\r\n--/g)].map(([, name, value]) => [name, value]));

type Page = Awaited<ReturnType<typeof openFixture>>;
const DIALOG = '.t-dialog--zones';

/** The task open, and what its page sends: the address and the body of each request. */
async function task(props: Record<string, string>): Promise<{ page: Page; posts: string[] }> {
	const page = await openFixture('DialogTaskFixture', { width: 1280, height: 600, props });
	page.raw.setDefaultTimeout(5000);
	const posts: string[] = [];
	await page.raw.route('**/saved', (route) => {
		posts.push(`${route.request().method()} ${route.request().postData() ?? ''}`);
		return route.fulfill({ status: 204 });
	});
	await page.raw.click('#open');
	await page.raw.locator(DIALOG).waitFor();
	await page.raw.waitForFunction(() => document.querySelector('.t-dialog--zones')!.getAnimations().length === 0);
	return { page, posts };
}
const save = (page: Page) => page.raw.locator('.t-dialog-foot').getByRole('button', { name: 'Guardar', exact: true });

describe('a form of the product in the content of a Dialog, sent with a button of its foot', () => {
	it.each(['onsubmit', 'formaction'])('keeps it open when a field is wrong, with its error, in sight and with the focus on it (%s)', async (ends) => {
		const { page, posts } = await task({ ends, lines: '60' });
		try {
			await page.raw.fill('#name', '');
			await page.raw.evaluate(() => (document.querySelector('.t-dialog-body')!.scrollTop = 1e6));
			await save(page).click();
			await page.raw.locator(DIALOG).getByText('Escribe un nombre').waitFor();
			await expect.poll(() => page.raw.evaluate(() => document.activeElement!.id)).toBe('name');
			await page.quiet();
			const [field, body] = [await page.rect('#name'), await page.rect('.t-dialog-body')];
			expect([field.top >= body.top, field.bottom <= body.bottom]).toEqual([true, true]);
			expect(await page.raw.locator(DIALOG).count()).toBe(1);
			await allSent(page.raw);
			expect([await page.raw.textContent('#saved'), posts]).toEqual(['0', []]);
		} finally {
			await page.close();
		}
	});

	it.each(['its button', 'Enter'])('reaches the product with its fields and the button that sent them, with %s', async (by) => {
		const { page } = await task({ ends: 'onsubmit' });
		try {
			await page.raw.fill('#note', 'Dos');
			await page.raw.fill('#name', 'Uno');
			await (by === 'Enter' ? page.raw.press('#name', 'Enter') : save(page).click());
			await page.raw.locator(DIALOG).waitFor({ state: 'detached' });
			expect(await page.raw.textContent('#saved')).toBe('1');
			expect(JSON.parse((await page.raw.textContent('#last'))!)).toEqual({ name: 'Uno', note: 'Dos', with: 'save' });
			await page.raw.waitForFunction(() => document.activeElement?.id === 'open');
		} finally {
			await page.close();
		}
	});

	it('goes to its address with every field', async () => {
		const { page, posts } = await task({ ends: 'formaction', pickers: 'yes' });
		try {
			await page.raw.fill('#name', 'Uno');
			await save(page).click();
			await expect.poll(() => posts.length).toBe(1);
			expect(posts[0]).toMatch(/^POST /);
			expect(sent(posts[0])).toEqual({ name: 'Uno', note: '', day: '2026-12-22', time: '10:30', with: 'save' });
		} finally {
			await page.close();
		}
	});

	it('goes there too on a page without JavaScript, from the dialog the server drew open', async () => {
		bare ??= await (currentEngine() === 'webkit' ? webkit : chromium).launch();
		const context = await bare.newContext({ viewport: { width: 1280, height: 800 }, javaScriptEnabled: false });
		const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8');
		const { body } = render(DialogTaskFixture, { props: { ends: 'formaction', loaded: 'yes', pickers: 'yes' } });
		const page = await context.newPage();
		page.setDefaultTimeout(5000);
		const posts: string[] = [];
		await page.route('http://telar.test/**', (route) => {
			if (route.request().method() === 'POST') posts.push(`${new URL(route.request().url()).pathname} ${route.request().postData()}`);
			return route.fulfill({ contentType: 'text/html; charset=utf-8', body: `<!doctype html><html><head><style>${read('../../../dist/tokens.css')}${read('../../../styles/telar.css')}</style></head><body style="margin:0">${body}</body></html>` });
		});
		try {
			for (const by of ['Enter', 'its button']) {
				await page.goto('http://telar.test/edit');
				await page.fill('#name', 'Uno');
				await Promise.all([page.waitForURL('**/saved'), by === 'Enter' ? page.press('#name', 'Enter') : page.click('.t-dialog-foot button[type="submit"]')]);
			}
			expect(posts).toHaveLength(2);
			for (const post of posts) {
				expect(post).toMatch(/^\/saved /);
				expect(sent(post)).toMatchObject({ name: 'Uno', note: '', day: '2026-12-22', time: '10:30' });
			}
		} finally {
			await context.close();
		}
	});
});
