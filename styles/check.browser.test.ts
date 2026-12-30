import { afterAll, describe, expect, it } from 'vitest';
import { behaviorThemes, closeHarness, openFixture } from '../tests/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;

/** The colors of the theme as the browser writes them. */
const colors = (page: Page) =>
	page.raw.evaluate(() => {
		const probe = document.createElement('i');
		document.querySelector('.telar')!.append(probe);
		const all = Object.fromEntries(['accent', 'on-accent', 'line', 'danger', 'text-muted', 'text'].map((name) => ((probe.style.color = `var(--${name})`), [name, getComputedStyle(probe).color])));
		probe.remove();
		return all as Record<string, string>;
	});

const mark = (page: Page, id: string) =>
	page.raw.locator(`#${id}`).evaluate((box) => {
		const [own, dash] = [getComputedStyle(box), getComputedStyle(box, '::before')];
		return { border: own.borderTopColor, background: own.backgroundColor, dash: { content: dash.content, width: dash.width, height: dash.height, color: dash.backgroundColor } };
	});

for (const theme of behaviorThemes) {
	describe(`a check that is half marked (${theme})`, () => {
		it('is filled as a marked one, with a line of 10 by 2 in place of the check', async () => {
			const page = await openFixture('CheckStatesFixture', { theme });
			try {
				const color = await colors(page);
				expect(await mark(page, 'half')).toEqual({ border: color.accent, background: color.accent, dash: { content: '""', width: '10px', height: '2px', color: color['on-accent'] } });
			} finally {
				await page.close();
			}
		});

		it('darkens its color under the pointer, as a filled button, and is the same at half when it is off', async () => {
			const page = await openFixture('CheckStatesFixture', { theme });
			try {
				const color = await colors(page);
				await page.raw.hover('#half');
				await page.settled();
				const over = await page.raw.evaluate(() => {
					const probe = document.querySelector('.telar')!.appendChild(document.createElement('i'));
					probe.style.backgroundColor = 'color-mix(in srgb,var(--state-to) 25%,var(--accent))';
					const { backgroundColor } = getComputedStyle(probe);
					probe.remove();
					return backgroundColor;
				});
				expect(await mark(page, 'half')).toMatchObject({ border: over, background: over });
				expect(await mark(page, 'half-off')).toMatchObject({ border: color.accent, background: color.accent, dash: { width: '10px', height: '2px' } });
				expect(await page.style('#half-off', ['opacity'])).toEqual({ opacity: '0.5' });
			} finally {
				await page.close();
			}
		});
	});

	describe(`what is wrong in a check and in a group of options (${theme})`, () => {
		it('draws the border of a check that is missing in the tone of an error, and the whole box once it is marked', async () => {
			const page = await openFixture('CheckStatesFixture', { theme });
			try {
				const color = await colors(page);
				expect((await mark(page, 'wrong')).border).toBe(color.danger);
				await page.raw.hover('#wrong');
				await page.settled();
				expect((await mark(page, 'wrong')).border).toBe(color.danger);
				expect(await mark(page, 'wrong-on')).toMatchObject({ border: color.danger, background: color.danger });
			} finally {
				await page.close();
			}
		});

		it('draws a line of 1 inside the edge of a group with an error', async () => {
			const page = await openFixture('CheckStatesFixture', { theme });
			try {
				const color = await colors(page);
				expect((await page.style('#error', ['boxShadow'])).boxShadow).toBe(`${color.danger} 0px 0px 0px 1px inset`);
				expect((await page.style('#plain', ['boxShadow'])).boxShadow).toBe('none');
			} finally {
				await page.close();
			}
		});
	});

	describe(`the line of a check with its text (${theme})`, () => {
		it('says more in a second line of 13 by 18 in gray, under its name and from the same left edge', async () => {
			const page = await openFixture('CheckLineFixture', { theme });
			try {
				const color = await colors(page);
				expect(await page.style('#two small', ['display', 'fontSize', 'lineHeight', 'color'])).toEqual({ display: 'block', fontSize: '13px', lineHeight: '18px', color: color['text-muted'] });
				const [name, more] = [await page.rect('#two > span'), await page.rect('#two small')];
				expect(more.left).toBe(name.left);
				expect(more.top - name.top).toBe(34);
			} finally {
				await page.close();
			}
		});

		it('is gray and has no hand when it cannot be touched', async () => {
			const page = await openFixture('CheckLineFixture', { theme });
			try {
				const color = await colors(page);
				expect(await page.style('#off', ['color', 'cursor'])).toEqual({ color: color['text-muted'], cursor: 'default' });
				expect(await page.style('#one', ['color', 'cursor'])).toEqual({ color: color.text, cursor: 'pointer' });
			} finally {
				await page.close();
			}
		});
	});
}
