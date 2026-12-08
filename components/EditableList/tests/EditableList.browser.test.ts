import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

describe('EditableList in a real browser', () => {
	it('keeps the amount at 96 on the phone and in the panel of 560, and the add button centered under the list', async () => {
		for (const panel of ['328', '560']) {
			for (const theme of behaviorThemes) {
				const page = await openFixture('EditableListFixture', { theme, props: { panel } });
				try {
					const amount = await page.rect('.t-rep-row:nth-of-type(1) .t-affix');
					const list = await page.rect('.t-rep');
					const add = await page.rect('.t-rep > .t-add > .t-btn');
					expect(amount.width, `${panel} ${theme}`).toBe(96);
					expect(add.width, `${panel} ${theme}`).toBeLessThan(list.width);
					expect(Math.abs(add.left + add.width / 2 - (list.left + list.width / 2)), `${panel} ${theme}`).toBeLessThan(1);
					const last = await page.evaluate<number>(`[...document.querySelectorAll('.t-rep > .t-rep-row')].pop().getBoundingClientRect().bottom`);
					expect(add.top, `${panel} ${theme}`).toBeGreaterThanOrEqual(last);
					const grip = await page.rect('.t-rep-row .t-grip');
					expect([grip.width, grip.height]).toEqual([44, 44]);
				} finally {
					await page.close();
				}
			}
		}
	});

	it('lets the name field take what the other three leave', async () => {
		const page = await openFixture('EditableListFixture', { props: { panel: '328' } });
		try {
			const row = await page.rect('.t-rep-row:nth-of-type(1)');
			const name = await page.rect('.t-rep-row:nth-of-type(1) > .t-input');
			expect(name.width).toBeGreaterThan(60);
			expect(name.right).toBeLessThan(row.right);
		} finally {
			await page.close();
		}
	});

	it('has no grip when there is a single row', async () => {
		const page = await openFixture('EditableListFixture', { props: { count: '1' } });
		try {
			expect(await page.raw.locator('.t-grip').count()).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('reorders a row when a finger drags its grip', async () => {
		const page = await openFixture('EditableListFixture', { touch: true });
		try {
			const grip = await page.rect('.t-rep-row:nth-of-type(1) .t-grip');
			const third = await page.rect('.t-rep-row:nth-of-type(3)');
			const at = { x: grip.left + grip.width / 2, y: grip.top + grip.height / 2 };
			await page.swipe(at, { x: at.x, y: third.top + third.height - 4 }, 14);
			expect(await page.evaluate(() => (window as unknown as { __rows: string[] }).__rows)).toEqual(['r2', 'r3', 'r1']);
			expect(await page.raw.locator('.t-rep-row input.t-input').first().inputValue()).toBe('Option 2');
		} finally {
			await page.close();
		}
	});

	for (const touch of [true, false]) {
		const how = touch ? 'a finger' : 'the pointer';
		const drag = async (page: Awaited<ReturnType<typeof openFixture>>, to: (at: { x: number; y: number }) => number[]) => {
			const grip = await page.rect('.t-rep-row:nth-of-type(2) .t-grip');
			const at = { x: grip.left + grip.width / 2, y: grip.top + grip.height / 2 };
			const ys = to(at);
			if (touch) {
				const finger = await page.finger();
				await finger.down(at);
				for (const y of ys) await finger.move({ x: at.x, y });
				return () => finger.up();
			}
			await page.raw.mouse.move(at.x, at.y);
			await page.raw.mouse.down();
			for (const y of ys) await page.raw.mouse.move(at.x, y);
			return () => page.raw.mouse.up();
		};
		const path = (from: number, to: number) => Array.from({ length: 14 }, (_, i) => from + ((to - from) * (i + 1)) / 14);
		/** The rows with the transform of the drag, and the error of the one that is dragged. */
		const state = (page: Awaited<ReturnType<typeof openFixture>>) =>
			page.raw.evaluate(() => {
				const row = [...document.querySelectorAll<HTMLElement>('.t-rep-row')].find((r) => r.style.transform)!;
				const error = row.nextElementSibling?.classList.contains('t-help--error') ? (row.nextElementSibling as HTMLElement) : null;
				const add = document.querySelector<HTMLElement>('.t-rep > .t-add')!;
				const box = row.getBoundingClientRect();
				const errorBox = error?.getBoundingClientRect();
				return { top: box.top, bottom: box.bottom, errorTop: errorBox?.top ?? null, errorBottom: errorBox?.bottom ?? null, addTop: add.getBoundingClientRect().top };
			});

		it(`stops the dragged row and its error at the top of the first row and above the add button, dragged with ${how}`, async () => {
			const page = await openFixture('EditableListFixture', { touch, props: { errorOn: 'r2' } });
			try {
				const first = await page.rect('.t-rep-row:nth-of-type(1)');
				const up = await drag(page, (at) => path(at.y, 2));
				expect((await state(page)).top).toBeGreaterThanOrEqual(first.top - 0.5);
				await up();
				const down = await drag(page, (at) => path(at.y, 740));
				const end = await state(page);
				expect(end.errorBottom ?? end.bottom).toBeLessThanOrEqual(end.addTop - 8 + 0.5);
				await down();
			} finally {
				await page.close();
			}
		});

		it(`moves the error message with its row while it is dragged with ${how}`, async () => {
			const page = await openFixture('EditableListFixture', { touch, props: { errorOn: 'r2' } });
			try {
				const row = await page.rect('.t-rep-row:nth-of-type(2)');
				const error = await page.rect('.t-rep > .t-help--error');
				const up = await drag(page, (at) => path(at.y, at.y - 20));
				const moved = await state(page);
				expect(moved.top).toBeLessThan(row.top - 10);
				expect(moved.errorTop! - moved.bottom).toBeCloseTo(error.top - (row.top + row.height), 0);
				await up();
			} finally {
				await page.close();
			}
		});
	}

	for (const theme of behaviorThemes) {
		for (const touch of [true, false]) {
			it(`lifts the dragged row as a rounded frame of 8 around its fields, in ${theme}, held by ${touch ? 'a finger' : 'the pointer'}`, async () => {
				const page = await openFixture('EditableListFixture', { theme, touch, props: { errorOn: 'r2' } });
				try {
					const before = await page.raw.evaluate(() => [...document.querySelectorAll('.t-rep-row, .t-rep > .t-help--error, .t-rep > .t-add')].map((n) => n.getBoundingClientRect().top));
					const grip = await page.rect('.t-rep-row:nth-of-type(2) .t-grip');
					const at = { x: grip.left + grip.width / 2, y: grip.top + grip.height / 2 };
					const ys = [at.y - 4, at.y - 8, at.y - 12];
					let release: () => Promise<unknown>;
					if (touch) {
						const finger = await page.finger();
						await finger.down(at);
						for (const y of ys) await finger.move({ x: at.x, y });
						release = () => finger.up();
					} else {
						await page.raw.mouse.move(at.x, at.y);
						await page.raw.mouse.down();
						for (const y of ys) await page.raw.mouse.move(at.x, y);
						release = () => page.raw.mouse.up();
					}
					const held = await page.raw.evaluate(() => {
						const row = document.querySelector<HTMLElement>('.t-rep-row.is-lifted')!;
						const error = document.querySelector<HTMLElement>('.t-rep > .t-help--error')!;
						const frame = getComputedStyle(row, '::before');
						const root = getComputedStyle(document.querySelector('.telar')!);
						const box = row.getBoundingClientRect();
						const errorBox = error.getBoundingClientRect();
						const css = getComputedStyle(row);
						return {
							rowBg: css.backgroundColor,
							rowShadow: css.boxShadow,
							frameBg: frame.backgroundColor,
							frameBorder: `${frame.borderTopWidth} ${frame.borderTopStyle} ${frame.borderTopColor}`,
							radius: frame.borderTopLeftRadius,
							shadow: frame.boxShadow,
							w: parseFloat(frame.width),
							h: parseFloat(frame.height),
							top: parseFloat(frame.top),
							left: parseFloat(frame.left),
							rowW: box.width,
							rowH: box.height,
							errorBottomBelowRow: errorBox.bottom - box.bottom,
							surface: root.getPropertyValue('--surface').trim(),
							fieldBg: getComputedStyle(row.querySelector('.t-input')!).backgroundColor,
							line: (() => {
								const probe = document.createElement('i');
								probe.style.color = 'var(--line)';
								row.append(probe);
								const c = getComputedStyle(probe).color;
								probe.remove();
								return c;
							})(),
							page: (() => {
								const probe = document.createElement('i');
								probe.style.color = 'var(--surface)';
								row.append(probe);
								const c = getComputedStyle(probe).color;
								probe.remove();
								return c;
							})(),
							tops: [...document.querySelectorAll('.t-rep-row, .t-rep > .t-help--error, .t-rep > .t-add')].map((n) => n.getBoundingClientRect().top)
						};
					});
					expect(held.rowBg).toBe('rgba(0, 0, 0, 0)');
					expect(held.rowShadow).toBe('none');
					expect(held.frameBg).toBe(held.page);
					expect(held.frameBorder).toBe(`1px solid ${held.line}`);
					expect(held.radius).toBe('24px');
					expect(held.left).toBe(-8);
					expect(held.top).toBe(-8);
					expect(held.w + 2).toBe(held.rowW + 16);
					// the frame wraps the error of its row too
					expect(held.top + held.h + 2).toBeCloseTo(held.rowH + held.errorBottomBelowRow + 8, 0);
					if (theme === 'dark') expect(held.shadow).toBe('none');
					else expect(held.shadow).not.toBe('none');
					expect(held.fieldBg).not.toBe(held.frameBg);
					// the other rows stay where they were
					expect(held.tops.filter((_, i) => i !== 1 && i !== 2)).toEqual(before.filter((_, i) => i !== 1 && i !== 2));
					await release();
				} finally {
					await page.close();
				}
			});
		}
	}

	for (const theme of behaviorThemes) {
		for (const touch of [true, false]) {
			it(`paints the lifted row, its frame and its error above the rows it passes over, in ${theme}, held by ${touch ? 'a finger' : 'the pointer'}`, async () => {
				const page = await openFixture('EditableListFixture', { theme, touch, props: { errorOn: 'r2' } });
				try {
					const grip = await page.rect('.t-rep-row:nth-of-type(2) .t-grip');
					const at = { x: grip.left + grip.width / 2, y: grip.top + grip.height / 2 };
					const ys = [at.y + 8, at.y + 20, at.y + 32, at.y + 42];
					let release: () => Promise<unknown>;
					if (touch) {
						const finger = await page.finger();
						await finger.down(at);
						for (const y of ys) await finger.move({ x: at.x, y });
						release = () => finger.up();
					} else {
						await page.raw.mouse.move(at.x, at.y);
						await page.raw.mouse.down();
						for (const y of ys) await page.raw.mouse.move(at.x, y);
						release = () => page.raw.mouse.up();
					}
					const hit = await page.raw.evaluate(() => {
						const row = document.querySelector<HTMLElement>('.t-rep-row.is-lifted')!;
						const error = document.querySelector<HTMLElement>('.t-rep > .t-help--error')!;
						const r = row.getBoundingClientRect();
						const e = error.getBoundingClientRect();
						const frame = { left: r.left - 8, right: r.right + 8, top: r.top - 8, bottom: e.bottom + 8 };
						const points: { x: number; y: number }[] = [];
						for (const input of document.querySelectorAll<HTMLElement>('.t-rep-row:not(.is-lifted) .t-input')) {
							const b = input.getBoundingClientRect();
							const x0 = Math.max(b.left, frame.left), x1 = Math.min(b.right, frame.right);
							const y0 = Math.max(b.top, frame.top), y1 = Math.min(b.bottom, frame.bottom);
							// the parts of the field under the frame that are not under the error
							for (const [a, z] of [[y0, Math.min(y1, e.top)], [Math.max(y0, e.bottom), y1]]) if (x1 > x0 && z - a > 2) points.push({ x: (x0 + x1) / 2, y: (a + z) / 2 });
						}
						const covered = points.map((p) => {
							const over = document.elementFromPoint(p.x, p.y);
							return !!over && row.contains(over);
						});
						const atError = document.elementFromPoint((e.left + e.right) / 2, (e.top + e.bottom) / 2);
						return { points: points.length, covered, errorHit: !!atError && error.contains(atError) };
					});
					expect(hit.points, 'a neighbour field lies under the frame').toBeGreaterThan(0);
					expect(hit.covered.every(Boolean), JSON.stringify(hit.covered)).toBe(true);
					expect(hit.errorHit).toBe(true);
					await release();
				} finally {
					await page.close();
				}
			});
		}
	}

	it('lets the name grow up to the remove button when there is no amount', async () => {
		for (const theme of behaviorThemes) {
			const page = await openFixture('EditableListFixture', { theme, props: { nameOnly: '1' } });
			try {
				expect(await page.raw.locator('.t-rep-row .t-affix').count()).toBe(0);
				const name = await page.rect('.t-rep-row:nth-of-type(1) > .t-input');
				const remove = await page.rect('.t-rep-row:nth-of-type(1) > .t-iconbtn');
				expect(Math.round(remove.left - name.right), theme).toBe(4);
				expect(name.width).toBeGreaterThan(200);
			} finally {
				await page.close();
			}
		}
	});
});

describe('EditableList when its list goes away during a drag', () => {
	it('does not throw when the finger keeps moving and lifts', async () => {
		const page = await openFixture('EditableListFixture', { touch: true });
		const errors: string[] = [];
		page.raw.on('pageerror', (error) => errors.push(error.message));
		try {
			const grip = await page.rect('.t-rep-row:nth-of-type(2) .t-grip');
			const at = { x: grip.left + grip.width / 2, y: grip.top + grip.height / 2 };
			const finger = await page.finger();
			await finger.down(at);
			await finger.move({ x: at.x, y: at.y + 10 });
			await page.evaluate(() => (window as unknown as { __hide: () => void }).__hide());
			await finger.move({ x: at.x, y: at.y + 30 });
			await finger.move({ x: at.x, y: at.y + 50 });
			await finger.up();
			await page.raw.waitForTimeout(50);
			expect(errors).toEqual([]);
		} finally {
			await page.close();
		}
	});
});

describe('EditableList with headers', () => {
	for (const count of ['1', '3']) {
		it(`starts each header where its field starts and ends the amount one where its field ends (${count} rows)`, async () => {
			const page = await openFixture('EditableListFixture', { props: { headers: '1', count } });
			try {
				const name = await page.rect('.t-rep-head > .name');
				const amount = await page.rect('.t-rep-head > .amount');
				const field = await page.rect('.t-rep > .t-rep-row > .t-input');
				const affix = await page.rect('.t-rep > .t-rep-row > .t-affix');
				expect(Math.round(name.left)).toBe(Math.round(field.left));
				expect(Math.round(amount.right)).toBe(Math.round(affix.right));
				expect(name.bottom).toBeLessThanOrEqual(field.top);
				expect(await page.evaluate<string | null>(`document.querySelector('.t-rep-head').getAttribute('aria-hidden')`)).toBe('true');
			} finally {
				await page.close();
			}
		});
	}

	it('names only the name when the list has no amount', async () => {
		const page = await openFixture('EditableListFixture', { props: { headers: '1', nameOnly: '1' } });
		try {
			expect(await page.evaluate<string[]>(`[...document.querySelectorAll('.t-rep-head > span:not(:empty)')].map((one) => one.textContent)`)).toEqual(['Name']);
		} finally {
			await page.close();
		}
	});
});
