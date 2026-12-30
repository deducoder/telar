import { PNG } from 'pngjs';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes, type FixturePage } from '../tests/browser/harness';

afterAll(closeHarness);

for (const theme of behaviorThemes) {
	describe(`the busy button (${theme})`, () => {
		it('keeps the fill, the height and the color of the button at rest', async () => {
			const page = await openFixture('BusyFixture', { theme });
			try {
				const rest = await page.style('#rest', ['backgroundColor', 'color', 'opacity', 'paddingLeft', 'paddingRight', 'borderTopColor']);
				const busy = await page.style('#busy', ['backgroundColor', 'color', 'opacity', 'paddingLeft', 'paddingRight', 'borderTopColor']);
				expect(busy).toEqual(rest);
				expect(Math.round((await page.rect('#busy')).height)).toBe(Math.round((await page.rect('#rest')).height));
				expect(Math.round((await page.rect('#busy')).width)).toBe(Math.round((await page.rect('#rest')).width));
			} finally {
				await page.close();
			}
		});

		it('does not shrink when the keyboard presses it', async () => {
			const page = await openFixture('BusyFixture', { theme });
			try {
				await page.raw.addStyleTag({ content: '*{transition:none!important}' });
				const pressed = async (id: string) => {
					await page.raw.locator(id).focus();
					await page.raw.keyboard.down('Space');
					const { transform } = await page.style(id, ['transform']);
					await page.raw.keyboard.up('Space');
					return transform;
				};
				expect(await pressed('#rest')).toBe('matrix(0.97, 0, 0, 0.97, 0, 0)');
				expect(await pressed('#busy')).toBe('none');
			} finally {
				await page.close();
			}
		});

		it('draws the ring of the symbols of status: its whole path faint and a stretch with round ends, in the color of the text, one turn in 800 ms', async () => {
			const page = await openFixture('BusyFixture', { theme });
			try {
				expect(await page.style('#busy .t-spin', ['animationName', 'animationDuration', 'animationIterationCount'])).toEqual({ animationName: 't-spin', animationDuration: '0.8s', animationIterationCount: 'infinite' });
				// Four times larger, and stopped where its turn starts, so each point of its box of 24 is seen apart from the ones beside it
				const { ring, background, text } = await page.evaluate(() => {
					const spin = document.querySelector<HTMLElement>('#busy .t-spin')!;
					spin.style.cssText = 'width:96px;height:96px;margin:0;animation:none';
					const { left, top } = spin.getBoundingClientRect();
					const { backgroundColor, color } = getComputedStyle(document.querySelector('#busy')!);
					return { ring: { left, top }, background: backgroundColor, text: color };
				});
				const clip = { x: Math.round(ring.left), y: Math.round(ring.top), width: 96, height: 96 };
				const image = PNG.sync.read(await page.raw.screenshot({ clip }));
				const scale = image.width / 24;
				const red = (color: string) => Number(color.match(/\d+/)![0]);
				/** How much of the color of the text a point of the box of 24 has, from 0 to 1. */
				const drawn = (x: number, y: number) => {
					const at = (Math.round(y * scale) * image.width + Math.round(x * scale)) * 4;
					return (image.data[at] - red(background)) / (red(text) - red(background));
				};
				for (const [x, y] of [[3, 12], [12, 3], [5.64, 5.64]]) expect(drawn(x, y), `path at ${x}, ${y}`).toBeCloseTo(0.3, 1);
				for (const [x, y] of [[21, 12.5], [18.36, 18.36], [12, 21]]) expect(drawn(x, y), `stretch at ${x}, ${y}`).toBeCloseTo(1, 1);
				// Before where it starts: its middle is drawn and its edge is not, as in a round end
				expect(drawn(20.97, 11.4)).toBeCloseTo(1, 1);
				expect(drawn(21.8, 11)).toBeLessThan(0.5);
				// It is a ring of 20, with nothing in its center
				for (const [x, y] of [[12, 12], [1, 12], [12, 6], [1, 1]]) expect(drawn(x, y), `nothing at ${x}, ${y}`).toBeCloseTo(0, 1);
			} finally {
				await page.close();
			}
		});

		it('takes the box of the icon of its button: 24, and 20 in a small one and in the ones of a place', async () => {
			const page = await openFixture('BusyFixture', { theme });
			try {
				const box = (id: string) => page.style(`#${id} .t-spin`, ['width', 'height']);
				expect(await box('busy')).toEqual({ width: '24px', height: '24px' });
				expect(await box('busy-small')).toEqual({ width: '20px', height: '20px' });
				expect(await box('busy-place')).toEqual({ width: '20px', height: '20px' });
				expect((await page.rect('#busy-small')).height).toBe(40);
			} finally {
				await page.close();
			}
		});

		it('stands still with reduced motion: nothing repeats', async () => {
			const page = await openFixture('BusyFixture', { theme, reducedMotion: true });
			try {
				const spin = await page.style('.t-spin', ['animationName']);
				expect(spin.animationName).toBe('none');
			} finally {
				await page.close();
			}
		});

		it('ignores the pointer and shows the default cursor', async () => {
			const page = await openFixture('BusyFixture', { theme });
			try {
				const busy = await page.style('#busy', ['pointerEvents', 'cursor']);
				expect(busy).toEqual({ pointerEvents: 'none', cursor: 'default' });
			} finally {
				await page.close();
			}
		});
	});
}

describe('a button that is off and waits', () => {
	const PIECES = ['button', 'icon', 'link', 'bottom', 'bottomlink'];

	it('looks and measures as one that is only off, past the 300 ms', async () => {
		const page = await openFixture('OffWaitFixture');
		try {
			await page.raw.waitForSelector('#on .t-btn.is-busy');
			const looks = (id: string) =>
				page.raw.evaluate((id) => {
					const button = document.querySelector(`#${id} :is(.t-btn,.t-iconbtn)`)!;
					const seen = (one: Element) => {
						const { opacity, visibility } = getComputedStyle(one);
						return `${opacity} ${visibility}`;
					};
					const { opacity, backgroundColor, color, cursor } = getComputedStyle(button);
					return { opacity, backgroundColor, color, cursor, width: button.getBoundingClientRect().width, inside: [...button.querySelectorAll('.t-btn-faces > *, .t-swap > *')].map(seen) };
				}, id);
			for (const piece of PIECES) expect(await looks(`${piece}-off-waits`), piece).toEqual(await looks(`${piece}-off`));
		} finally {
			await page.close();
		}
	});
});

describe('un botón que espera en un grupo de campos', () => {
	const PIECES = ['button', 'icon', 'bottom', 'notice'];
	const BUTTON = ':is(.t-btn,.t-iconbtn,.t-notice)';
	/** What is heard of a button and how it is drawn, with what it has inside. */
	const looks = (page: FixturePage, id: string) =>
		page.raw.evaluate(
			([id, BUTTON]) => {
				const button = document.querySelector(`#${id} ${BUTTON}`)!;
				const drawn = (one: Element) => (({ opacity, visibility }) => `${opacity} ${visibility}`)(getComputedStyle(one));
				const { opacity, backgroundColor, color, cursor } = getComputedStyle(button);
				return {
					busy: button.getAttribute('aria-busy'),
					waits: button.getAttribute('aria-disabled'),
					shown: button.classList.contains('is-busy'),
					look: { opacity, backgroundColor, color, cursor, width: button.getBoundingClientRect().width },
					inside: [...button.querySelectorAll('.t-btn-faces > *, .t-swap > *, .t-notice-faces > *')].map(drawn),
					said: button.textContent!.trim()
				};
			},
			[id, BUTTON]
		);
	const group = (page: FixturePage, off: string) => page.raw.evaluate((off) => (window as unknown as { group(off: string): void }).group(off), off);

	it('se ve y se oye solo apagado cuando su grupo está apagado, pasados los 300 ms', async () => {
		const page = await openFixture('GroupWaitFixture');
		try {
			// The one of the legend, which its group does not turn off: when it shows its wait, the time of the others has passed too
			await page.raw.waitForSelector('#legend .t-btn.is-busy');
			for (const piece of PIECES) expect(await looks(page, `${piece}-group`), piece).toEqual(await looks(page, `${piece}-own`));
		} finally {
			await page.close();
		}
	});

	it('enseña su espera si el grupo se enciende, y deja de hacerlo si se apaga otra vez', async () => {
		const page = await openFixture('GroupWaitFixture');
		try {
			for (const off of ['no', 'yes', 'no']) {
				await group(page, off);
				const on = off === 'no';
				for (const piece of PIECES) {
					await expect.poll(async () => (({ busy, waits, shown }) => ({ busy, waits, shown }))(await looks(page, `${piece}-group`)), `${piece} ${off}`).toEqual({ busy: on ? 'true' : null, waits: on ? 'true' : null, shown: on });
				}
			}
		} finally {
			await page.close();
		}
	});

	it('enseña su espera en un diálogo escrito dentro de un grupo apagado, que ya no lo rodea', async () => {
		const page = await openFixture('GroupMoveFixture');
		try {
			const button = page.raw.locator('#moved .t-btn');
			await button.waitFor();
			expect(await button.evaluate((one) => [!!one.closest('fieldset'), one.matches(':disabled')])).toEqual([false, false]);
			await expect.poll(async () => (await looks(page, 'moved')).shown).toBe(true);
			expect(await looks(page, 'moved')).toMatchObject({ busy: 'true', waits: 'true' });
		} finally {
			await page.close();
		}
	});

	it('enseña su espera cuando se enciende con su grupo y pasa a ser un enlace', async () => {
		const page = await openFixture('GroupMoveFixture', { props: { piece: 'link' } });
		try {
			await page.raw.waitForSelector('#bottom button:disabled');
			await page.raw.evaluate(() => (window as unknown as { load(): void }).load());
			await page.raw.waitForSelector('#bottom a');
			await page.raw.evaluate(() => (window as unknown as { go(): void }).go());
			for (const piece of ['icon', 'bottom']) {
				await expect.poll(async () => (await looks(page, piece)).shown, piece).toBe(true);
				expect(await looks(page, piece), piece).toMatchObject({ busy: 'true', waits: 'true' });
			}
		} finally {
			await page.close();
		}
	});

	it('se dibuja aunque su grupo no tenga nada alrededor', async () => {
		const page = await openFixture('GroupMoveFixture', { props: { piece: 'shadow' } });
		try {
			await expect.poll(() => page.raw.evaluate(() => document.querySelector('#shadow')?.shadowRoot?.querySelector('button')?.textContent?.trim())).toBe('Guardar');
			expect(await page.raw.evaluate(() => document.querySelector('#shadow')!.shadowRoot!.querySelector('button')!.getAttribute('aria-disabled'))).toBeNull();
		} finally {
			await page.close();
		}
	});
});

describe('the times of the loading pieces', () => {
	it('come from the motion tokens: a beat of the skeleton in --motion-pulse and a turn of the spin in --motion-spin', async () => {
		const page = await openFixture('BusyFixture');
		try {
			expect(await page.variable('.telar', '--motion-pulse')).toBe('1600ms');
			expect(await page.variable('.telar', '--motion-spin')).toBe('800ms');
			await page.raw.evaluate(() => {
				const telar = document.querySelector<HTMLElement>('.telar')!;
				telar.style.setProperty('--motion-pulse', '2s');
				telar.style.setProperty('--motion-spin', '1s');
			});
			expect((await page.style('#skel', ['animationDuration'])).animationDuration).toBe('2s');
			expect((await page.style('.t-spin', ['animationDuration'])).animationDuration).toBe('1s');
		} finally {
			await page.close();
		}
	});
});
