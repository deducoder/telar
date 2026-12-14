import { readFileSync } from 'node:fs';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const telar = readFileSync(new URL('./telar.css', import.meta.url), 'utf8');

describe('the margin of the body under Telar', () => {
	// A document of its own: the page of the harness already takes the margin of its body away
	async function marginOf(html: string, body: string, product = ''): Promise<string> {
		const page = await openFixture('WrapFixture', { width: 390, height: 300 });
		try {
			return await page.raw.evaluate(
				async ([css, htmlClass, bodyClass, own]) => {
					const frame = document.createElement('iframe');
					frame.srcdoc = `<!doctype html><html class="${htmlClass}"><head><style>${own}</style><style>${css}</style></head><body class="${bodyClass}"></body></html>`;
					await new Promise((done) => {
						frame.onload = done;
						document.body.append(frame);
					});
					return frame.contentWindow!.getComputedStyle(frame.contentDocument!.body).marginTop;
				},
				[telar, html, body, product]
			);
		} finally {
			await page.close();
		}
	}

	it('is none with Telar on the root of the document', async () => {
		expect(await marginOf('telar', '')).toBe('0px');
	});

	it('is none with Telar on the body', async () => {
		expect(await marginOf('', 'telar')).toBe('0px');
	});

	it('stays the one the product gives its body, even in a sheet loaded before Telar', async () => {
		expect(await marginOf('telar', '', 'body{margin:12px}')).toBe('12px');
	});

	it('stays the one of the browser in a document where Telar is only on a piece', async () => {
		expect(await marginOf('', '')).toBe('8px');
	});
});
