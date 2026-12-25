import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { chromium, webkit, type Browser } from 'playwright';
import { closeHarness, currentEngine, openFixture } from '../../../tests/browser/harness';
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
	const page = await openFixture('DialogTaskFixture', { width: 1280, height: 800, props });
	page.raw.setDefaultTimeout(5000);
	const posts: string[] = [];
	for (const path of ['saved', 'delete'])
		await page.raw.route(`**/${path}`, (route) => {
			posts.push(`${route.request().method()} /${path} ${route.request().postData() ?? ''}`);
			return route.fulfill({ status: 204 });
		});
	await page.raw.click('#open');
	await page.raw.locator(DIALOG).waitFor();
	await page.raw.waitForFunction(() => document.querySelector('.t-dialog--zones')!.getAnimations().length === 0);
	return { page, posts };
}
const save = (page: Page) => page.raw.locator('.t-dialog-foot').getByRole('button', { name: 'Guardar', exact: true });
const saved = (page: Page) => page.raw.textContent('#saved');
const focused = (page: Page) => page.raw.evaluate(() => document.activeElement!.id);
/** The whole field is seen in the content, with its label over it. */
async function inSight(page: Page, id: string) {
	const [field, body] = [await page.rect(`#${id}`), await page.rect('.t-dialog-body')];
	expect([field.top - 24 >= body.top, field.bottom <= body.bottom]).toEqual([true, true]);
}
/** Long enough for a form that is sent by mistake to be seen. */
const settle = (page: Page) => page.raw.waitForTimeout(300);

describe('the fields of a Dialog that are sent with one that is wrong', () => {
	it.each(['onsubmit', 'formaction'])('keep it open, with the error of the field the browser refuses and the focus on it (%s)', async (ends) => {
		const { page, posts } = await task({ ends });
		try {
			await page.raw.fill('#name', '');
			expect(await page.raw.locator(DIALOG).getByText('Escribe un nombre').count()).toBe(0);
			// From the field itself: leaving it would show its error without sending
			await page.raw.press('#name', 'Enter');
			await page.raw.locator(DIALOG).getByText('Escribe un nombre').waitFor();
			await expect.poll(() => focused(page)).toBe('name');
			expect(await page.raw.locator(DIALOG).count()).toBe(1);
			expect([await saved(page), posts]).toEqual(['0', []]);
		} finally {
			await page.close();
		}
	});

	it('give the focus to the field the product finds wrong, in sight in a long content', async () => {
		const { page } = await task({ ends: 'onsubmit', lines: '60' });
		try {
			await page.raw.fill('#note', 'mal');
			await page.raw.evaluate(() => (document.querySelector('.t-dialog-body')!.scrollTop = 1e6));
			await save(page).click();
			await page.raw.locator(DIALOG).getByText('Escribe otra nota').waitFor();
			await expect.poll(() => focused(page)).toBe('note');
			await inSight(page, 'note');
			expect(await page.raw.locator(DIALOG).count()).toBe(1);
		} finally {
			await page.close();
		}
	});

	it.each([
		['day', 'Elige otro día'],
		['time', 'Elige otra hora'],
		['day-said', 'Elige otro día'],
		['time-said', 'Elige otra hora']
	])('keep it open with what is wrong with a picker (%s), and the focus in sight on what a person reaches', async (wrong, text) => {
		const { page } = await task({ ends: 'onsubmit', pickers: 'yes', lines: '60', wrong });
		const id = wrong.split('-')[0];
		try {
			await page.raw.evaluate(() => (document.querySelector('.t-dialog-body')!.scrollTop = 1e6));
			expect(await page.raw.locator(DIALOG).getByText(text).count()).toBe(0);
			await save(page).click();
			await page.raw.locator(DIALOG).getByText(text).waitFor();
			await expect.poll(() => focused(page)).toBe(id);
			expect(await page.raw.evaluate(() => !document.activeElement!.closest('[inert]') && !document.activeElement!.classList.contains('t-picker-native'))).toBe(true);
			await settle(page);
			await inSight(page, id);
			expect(await page.raw.locator(DIALOG).count()).toBe(1);
			expect(await saved(page)).toBe(wrong.endsWith('-said') ? '1' : '0');
		} finally {
			await page.close();
		}
	});

	it('keep it open with the focus in sight on a field of the browser with no piece around it', async () => {
		const { page } = await task({ ends: 'onsubmit', lines: '60', wrong: 'loose' });
		try {
			await page.raw.evaluate(() => (document.querySelector('.t-dialog-body')!.scrollTop = 1e6));
			await save(page).click();
			await expect.poll(() => focused(page)).toBe('loose');
			await settle(page);
			const [field, body] = [await page.rect('#loose'), await page.rect('.t-dialog-body')];
			expect([field.top >= body.top, field.bottom <= body.bottom]).toEqual([true, true]);
			// Its error is the bubble of the browser, which is not in the page: what the browser would say in it
			expect(await page.raw.locator('#loose').evaluate((node) => [(node as HTMLInputElement).validity.valueMissing, node.matches(':user-invalid')])).toEqual([true, true]);
			expect([await page.raw.locator(DIALOG).count(), await saved(page)]).toEqual([1, '0']);
		} finally {
			await page.close();
		}
	});

	it('give the focus to the field the server refuses, once the wait ends', async () => {
		const { page } = await task({ ends: 'onsubmit', save: 'reject' });
		try {
			await save(page).click();
			await page.raw.locator(DIALOG).getByText('Ya existe').waitFor();
			await expect.poll(() => focused(page)).toBe('name');
		} finally {
			await page.close();
		}
	});
});

describe('the fields of a Dialog that are right', () => {
	it('reach the product as those of a form, with the button that sent them', async () => {
		const { page, posts } = await task({ ends: 'onsubmit' });
		try {
			await page.raw.fill('#name', 'Uno');
			await page.raw.fill('#note', 'Dos');
			await save(page).click();
			await page.raw.locator(DIALOG).waitFor({ state: 'detached' });
			expect(JSON.parse((await page.raw.textContent('#last'))!)).toEqual({ name: 'Uno', note: 'Dos', with: 'save' });
			expect([await saved(page), posts]).toEqual(['1', []]);
			await page.raw.waitForFunction(() => document.activeElement?.id === 'open');
		} finally {
			await page.close();
		}
	});

	it('go to its formaction as those of a form, every one of them', async () => {
		const { page, posts } = await task({ ends: 'formaction', pickers: 'yes', area: 'yes' });
		try {
			await page.raw.fill('#name', 'Uno');
			await page.raw.fill('#note', 'Dos');
			await page.raw.fill('#area', 'Tres');
			await save(page).click();
			await expect.poll(() => posts.length).toBe(1);
			expect(posts[0]).toMatch(/^POST \/saved /);
			expect(sent(posts[0])).toEqual({ name: 'Uno', note: 'Dos', area: 'Tres', day: '2026-12-22', time: '10:30', with: 'save' });
		} finally {
			await page.close();
		}
	});

	it('go in the address with a formmethod of get', async () => {
		const { page } = await task({ ends: 'formaction', method: 'get' });
		try {
			await page.raw.route(/\/saved\?/, (route) => route.fulfill({ status: 204 }));
			await page.raw.fill('#name', 'Uno');
			const [request] = await Promise.all([page.raw.waitForRequest(/\/saved\?/), save(page).click()]);
			expect(request.method()).toBe('GET');
			expect(Object.fromEntries(new URL(request.url()).searchParams)).toEqual({ name: 'Uno', note: '', with: 'save' });
		} finally {
			await page.close();
		}
	});

	it('are not sent by a form of the page it is written in', async () => {
		const { page } = await task({ ends: 'onsubmit', around: 'yes' });
		try {
			await save(page).click();
			await expect.poll(() => saved(page)).toBe('1');
			await settle(page);
			expect(await page.raw.textContent('#outside')).toBe('0');
		} finally {
			await page.close();
		}
	});

	it('go there too on a page without JavaScript, from the dialog the server drew open', async () => {
		bare ??= await (currentEngine() === 'webkit' ? webkit : chromium).launch();
		const context = await bare.newContext({ viewport: { width: 1280, height: 800 }, javaScriptEnabled: false });
		const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8');
		const { body } = render(DialogTaskFixture, { props: { ends: 'formaction', loaded: 'yes', asks: 'yes', pickers: 'yes', area: 'yes' } });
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
				expect(sent(post)).toMatchObject({ name: 'Uno', note: '', area: '', day: '2026-12-22', time: '10:30' });
			}
		} finally {
			await context.close();
		}
	});
});

describe('Enter in a field of a Dialog', () => {
	it.each([
		['with a button before it that goes to another address', { foot: 'danger' }],
		['with a question in its content that deletes', { asks: 'yes' }]
	])('saves once and never deletes, %s', async (_, props) => {
		for (const ends of ['onsubmit', 'formaction']) {
			const { page, posts } = await task({ ends, ...(props as Record<string, string>) });
			try {
				await page.raw.press('#name', 'Enter');
				if (ends === 'onsubmit') {
					await expect.poll(() => saved(page)).toBe('1');
					expect(JSON.parse((await page.raw.textContent('#last'))!).with).toBe('save');
				} else await expect.poll(() => posts.length).toBe(1);
				await settle(page);
				expect(posts.filter((one) => !one.startsWith('POST /saved'))).toEqual([]);
				expect(posts.length).toBe(ends === 'formaction' ? 1 : 0);
				expect(await page.raw.locator('.t-dialog:not(.t-dialog--zones):visible').count()).toBe(0);
			} finally {
				await page.close();
			}
		}
	});

	it('is a new line in a text area, and sends nothing', async () => {
		const { page } = await task({ ends: 'onsubmit', area: 'yes' });
		try {
			await page.raw.fill('#area', 'Uno');
			await page.raw.press('#area', 'Enter');
			await settle(page);
			expect(await page.raw.inputValue('#area')).toBe('Uno\n');
			expect(await saved(page)).toBe('0');
		} finally {
			await page.close();
		}
	});

	it.each([
		['its button is off', { save: 'off' }],
		['its button says it is off', { save: 'aria' }],
		['no button of it sends', { foot: 'none' }]
	])('sends nothing when %s', async (_, props) => {
		const { page } = await task({ ends: 'onsubmit', ...(props as Record<string, string>) });
		try {
			await page.raw.press('#name', 'Enter');
			await settle(page);
			expect(await saved(page)).toBe('0');
		} finally {
			await page.close();
		}
	});
});

describe('a button of a Dialog with its own address', () => {
	it('goes there and does not call onsubmit, from its foot', async () => {
		const { page, posts } = await task({ ends: 'onsubmit', foot: 'danger' });
		try {
			await page.raw.locator('.t-dialog-foot').getByRole('button', { name: 'Eliminar' }).click();
			await expect.poll(() => posts.length).toBe(1);
			expect(posts[0]).toMatch(/^POST \/delete /);
			expect(await saved(page)).toBe('0');
		} finally {
			await page.close();
		}
	});

	it('goes there from the question of its content, once it is confirmed', async () => {
		const { page, posts } = await task({ ends: 'onsubmit', asks: 'yes' });
		try {
			await page.raw.getByRole('button', { name: 'Eliminar sección' }).click();
			const question = page.raw.getByRole('alertdialog');
			await question.waitFor();
			await question.getByRole('button', { name: 'Eliminar' }).click();
			await expect.poll(() => posts.length).toBe(1);
			expect(posts[0]).toMatch(/^POST \/delete [\s\S]*name="name"/);
			expect(await saved(page)).toBe('0');
			expect(await page.raw.locator(DIALOG).count()).toBe(1);
		} finally {
			await page.close();
		}
	});
});

describe('a Dialog that is saving', () => {
	it('does not close nor send again until it ends', async () => {
		const { page } = await task({ ends: 'onsubmit', save: 'slow', foot: 'leave' });
		try {
			await save(page).click();
			await expect.poll(() => page.raw.locator('.t-dialog-head button').getAttribute('aria-disabled')).toBe('true');
			await save(page).click({ force: true });
			await page.raw.press('#name', 'Enter');
			await page.raw.keyboard.press('Escape');
			await page.raw.mouse.click(20, 700);
			for (const name of ['Cerrar', 'Salir sin guardar']) await page.raw.locator(DIALOG).getByRole('button', { name }).click({ force: true });
			await settle(page);
			expect(await page.raw.locator(DIALOG).count()).toBe(1);
			expect([await saved(page), await page.raw.textContent('#closed')]).toEqual(['1', '0']);
		} finally {
			await page.close();
		}
	});

	it('does not send again to its formaction', async () => {
		const { page, posts } = await task({ ends: 'formaction', save: 'slow' });
		try {
			await save(page).click();
			await expect.poll(() => posts.length).toBe(1);
			await expect.poll(() => page.raw.locator('.t-dialog-head button').getAttribute('aria-disabled')).toBe('true');
			await save(page).click({ force: true });
			await page.raw.press('#name', 'Enter');
			await settle(page);
			expect(posts.length).toBe(1);
			expect(await page.raw.locator(DIALOG).count()).toBe(1);
		} finally {
			await page.close();
		}
	});

	it('does not send the question of its content either', async () => {
		const { page, posts } = await task({ ends: 'onsubmit', save: 'slow', asks: 'yes' });
		try {
			await save(page).click();
			await expect.poll(() => page.raw.locator('.t-dialog-head button').getAttribute('aria-disabled')).toBe('true');
			await page.raw.getByRole('button', { name: 'Eliminar sección' }).click();
			await page.raw.getByRole('alertdialog').getByRole('button', { name: 'Eliminar' }).click();
			await settle(page);
			expect([await saved(page), posts]).toEqual(['1', []]);
		} finally {
			await page.close();
		}
	});
});

it('a Dialog with neither onsubmit nor formaction has no form of its own', async () => {
	const { page } = await task({});
	try {
		expect(await page.raw.locator(`${DIALOG} form`).count()).toBe(0);
	} finally {
		await page.close();
	}
});
