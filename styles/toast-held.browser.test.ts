import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

describe('the held state of a toast', () => {
	for (const theme of behaviorThemes) {
		it(`tints the toast with 12 % of --state-to, the pressed of 05 Interaction states, and keeps its tone (${theme})`, async () => {
			const page = await openFixture('ToastActionFixture', { theme, width: 360, height: 400 });
			try {
				const rest = await page.style('.t-toast', ['backgroundImage', 'backgroundColor']);
				expect(rest.backgroundImage).toBe('none');
				await page.raw.evaluate(() => document.querySelector('.t-toast')!.classList.add('is-held'));
				const held = await page.style('.t-toast', ['backgroundImage', 'backgroundColor']);
				expect(held.backgroundColor).toBe(rest.backgroundColor);
				// The same 12 % of the state colour over the tone, as a flat veil: both layers of the gradient are one colour.
				const layers = await page.raw.evaluate(() => {
					const probe = document.createElement('div');
					probe.className = 'telar';
					probe.setAttribute('data-theme', document.querySelector('.telar')!.getAttribute('data-theme')!);
					probe.style.background = 'color-mix(in srgb, var(--state-to) 12%, transparent)';
					document.body.append(probe);
					const colour = getComputedStyle(probe).backgroundColor;
					probe.remove();
					return colour;
				});
				expect(held.backgroundImage).toBe(`linear-gradient(${layers}, ${layers})`);
			} finally {
				await page.close();
			}
		});
	}
});
