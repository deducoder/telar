import { afterAll, describe, expect, it } from 'vitest';
import { behaviorThemes, closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const open = (props: Record<string, string> = {}, width = 390) => openFixture('StepsFixture', { width, height: 844, theme: behaviorThemes[0], props });

/** What each step looks like: the color of its symbol, its name and its line, by their tokens. */
const read = (page: FixturePage) =>
	page.raw.evaluate(() => {
		const root = document.querySelector('.telar')!;
		const names = new Map<string, string>();
		for (const token of ['--text', '--text-muted', '--line', '--info', '--success', '--danger', '--warning']) {
			const probe = document.createElement('i');
			probe.style.color = `var(${token})`;
			root.append(probe);
			names.set(getComputedStyle(probe).color, token.slice(2));
			probe.remove();
		}
		return [...document.querySelectorAll<HTMLElement>('.t-steps > li')].map((step) => {
			const symbol = step.querySelector('.t-step-sym');
			const name = getComputedStyle(step.querySelector('b') ?? step);
			const fill = getComputedStyle(step, '::after');
			const shown = fill.display !== 'none' && fill.content !== 'none';
			return {
				symbol: symbol ? `${names.get(getComputedStyle(symbol).color)} ${symbol.getBoundingClientRect().width}x${symbol.getBoundingClientRect().height}` : undefined,
				name: `${names.get(name.color)} ${name.fontWeight}`,
				// The clip of the fill leaves all of it or none
				line: !shown ? undefined : /^inset\(0(px|%)? round/.test(fill.clipPath) ? names.get(fill.backgroundColor) : 'empty'
			};
		});
	});

describe('Steps in vertical', () => {
	it('draws a symbol of 24 in the tone of each step and fills in the line under the ones done', async () => {
		const page = await open({ statuses: 'done,running,waiting,scheduled' });
		try {
			expect(await read(page)).toEqual([
				{ symbol: 'text-muted 24x24', name: 'text 400', line: 'text-muted' },
				{ symbol: 'info 24x24', name: 'text 500', line: 'empty' },
				{ symbol: 'text-muted 24x24', name: 'text-muted 400', line: 'empty' },
				{ symbol: 'text-muted 24x24', name: 'text-muted 400', line: undefined }
			]);
		} finally {
			await page.close();
		}
	});

	it('is success as a whole when all its steps are done, also with only one', async () => {
		for (const count of [4, 1]) {
			const page = await open({ statuses: Array(count).fill('done').join() });
			try {
				const found = await read(page);
				expect(found).toEqual(found.map((_, i) => ({ symbol: 'success 24x24', name: 'text 400', line: i < count - 1 ? 'success' : undefined })));
				expect(found.length).toBe(count);
			} finally {
				await page.close();
			}
		}
	});

	it('gives its color to the step that stopped it, danger if it failed, warning if it has one, none if it is paused, and leaves the others in gray', async () => {
		for (const [status, tone, name] of [['failed', 'danger', 'danger'], ['attention', 'warning', 'warning'], ['paused', 'text-muted', 'text']]) {
			const page = await open({ statuses: `done,${status},waiting,waiting` });
			try {
				expect(await read(page), status).toEqual([
					{ symbol: 'text-muted 24x24', name: 'text 400', line: 'text-muted' },
					{ symbol: `${tone} 24x24`, name: `${name} 500`, line: 'empty' },
					{ symbol: 'text-muted 24x24', name: 'text-muted 400', line: 'empty' },
					{ symbol: 'text-muted 24x24', name: 'text-muted 400', line: undefined }
				]);
			} finally {
				await page.close();
			}
		}
	});

	it('puts the name 12 beside the symbol, its detail under it and the line in the middle of the symbols, 4 apart from them', async () => {
		const page = await open({ details: 'Lunes 14 de diciembre|Tarda de 2 a 3 días||' });
		try {
			const at = await page.raw.evaluate(() => {
				const box = (el: Element) => el.getBoundingClientRect();
				const [first, second] = document.querySelectorAll('.t-steps > li');
				const line = getComputedStyle(first, '::before');
				const symbol = box(first.querySelector('.t-step-sym')!);
				return {
					name: box(first.querySelector('b')!).left - symbol.right,
					detail: box(first.querySelector('small')!).top - box(first.querySelector('b')!).bottom,
					step: box(second).top - box(first).top,
					line: [line.left, line.width, line.top, line.height]
				};
			});
			expect(at).toEqual({ name: 12, detail: 0, step: 62, line: ['11px', '2px', '28px', '30px'] });
		} finally {
			await page.close();
		}
	});
});

const LONG = 'Solicitud recibida|Revisión de documentos|Firma del contrato|Entrega';

describe('Steps in horizontal', () => {
	it('fills in the bar of each step the process got to, in its tone, and puts its name centered under it', async () => {
		const cases: [statuses: string, lines: string[], names: string[]][] = [
			['done,running,waiting,scheduled', ['text-muted', 'info', 'empty', 'empty'], ['text-muted 400', 'text 500', 'text-muted 400', 'text-muted 400']],
			['done,failed,waiting,waiting', ['text-muted', 'danger', 'empty', 'empty'], ['text-muted 400', 'danger 500', 'text-muted 400', 'text-muted 400']],
			['done,attention,waiting,waiting', ['text-muted', 'warning', 'empty', 'empty'], ['text-muted 400', 'warning 500', 'text-muted 400', 'text-muted 400']],
			['done,paused,waiting,waiting', ['text-muted', 'text-muted', 'empty', 'empty'], ['text-muted 400', 'text 500', 'text-muted 400', 'text-muted 400']],
			['done,done,done,done', ['success', 'success', 'success', 'success'], Array(4).fill('text-muted 400')]
		];
		for (const [statuses, lines, names] of cases) {
			const page = await open({ layout: 'horizontal', statuses });
			try {
				const found = await read(page);
				expect(found.map((one) => one.line), statuses).toEqual(lines);
				expect(found.map((one) => one.name), statuses).toEqual(names);
				const bars = await page.raw.evaluate(() =>
					[...document.querySelectorAll('.t-steps > li')].map((step) => {
						const [track, fill] = ['::before', '::after'].map((part) => getComputedStyle(step, part));
						const [box, name] = [step, step.querySelector('b')!].map((el) => el.getBoundingClientRect());
						return { same: track.height === '4px' && fill.height === '4px' && fill.width === track.width && fill.top === '0px', under: name.top - box.top, off: Math.abs(name.left + name.right - box.left - box.right) / 2 };
					})
				);
				for (const [i, bar] of bars.entries()) {
					expect(bar.same, statuses).toBe(true);
					expect(bar.under, statuses).toBe(12);
					// The name makes room for the symbol of the step that stopped it: both stay centered together
					expect(bar.off, statuses).toBeCloseTo(['text 500', 'danger 500', 'warning 500'].includes(names[i]) && !statuses.includes('running') ? 10 : 0, 0);
				}
			} finally {
				await page.close();
			}
		}
	});

	it('puts a symbol of 16 in the middle of the first line of the name, 4 from it and away from the next step, also with long names on a small phone', async () => {
		for (const width of [390, 320])
			for (const names of ['Recibido|Revisión|Firma|Entrega', LONG])
				for (const place of [0, 1, 3]) {
					const statuses = [0, 1, 2, 3].map((i) => (i < place ? 'done' : i === place ? 'failed' : 'waiting')).join();
					const page = await open({ layout: 'horizontal', statuses, names }, width);
					try {
						const at = await page.raw.evaluate((place) => {
							const step = document.querySelectorAll('.t-steps > li')[place];
							const [box, symbol, name] = [step, step.querySelector('.t-step-sym')!, step.querySelector('b')!].map((el) => el.getBoundingClientRect());
							return { size: [symbol.width, symbol.height], apart: name.left - symbol.right, level: symbol.top - name.top, left: symbol.left - box.left, right: box.right - name.right, lines: name.height / 18, page: document.documentElement.scrollWidth - innerWidth };
						}, place);
						const which = `${names} ${width} ${place}`;
						expect(at.size, which).toEqual([16, 16]);
						expect(at.apart, which).toBeCloseTo(4, 1);
						expect(at.level, which).toBeCloseTo(1, 1);
						// A name of 13 and its symbol are wider than a step of four at 320: they take up to 2 of the gap of 4, and no name breaks in a word
						expect(at.left, which).toBeGreaterThanOrEqual(-2.1);
						expect(at.right, which).toBeGreaterThanOrEqual(-2.1);
						if (names !== LONG) expect(at.lines, which).toBe(1);
						expect(at.page, which).toBeLessThanOrEqual(0);
					} finally {
						await page.close();
					}
				}
	});
});

describe('Steps in compact', () => {
	it('draws its line, with a symbol of 24 and what stopped it, 12 over the bar, in a box of its own', async () => {
		const cases: [statuses: string, symbol: string, name: string, word: string, lines: string[]][] = [
			['done,running,waiting,waiting', '--info', '--text', '', ['text-muted', 'info', 'empty', 'empty']],
			['done,failed,waiting,waiting', '--danger', '--danger', 'con error', ['text-muted', 'danger', 'empty', 'empty']],
			['done,attention,waiting,waiting', '--warning', '--warning', 'con aviso', ['text-muted', 'warning', 'empty', 'empty']],
			['done,paused,waiting,waiting', '--text-muted', '--text', 'en pausa', ['text-muted', 'text-muted', 'empty', 'empty']],
			['done,done,done,done', '--success', '--text', '', ['success', 'success', 'success', 'success']]
		];
		for (const [statuses, symbol, name, word, lines] of cases) {
			const page = await open({ layout: 'compact', statuses });
			try {
				const found = await page.raw.evaluate(() => {
					const color = (token: string) => {
						const probe = document.createElement('i');
						probe.style.color = `var(${token})`;
						document.querySelector('.telar')!.append(probe);
						const { color } = getComputedStyle(probe);
						probe.remove();
						return color;
					};
					const box = document.querySelector('.t-steps-box')!;
					const line = box.querySelector('.t-steps-line')!;
					const [outer, mark, text, bar] = [box, line.querySelector('.t-step-sym')!, line.querySelector('b')!, box.querySelector('.t-steps')!].map((el) => el.getBoundingClientRect());
					const token = (of: Element) => ['--info', '--success', '--warning', '--danger', '--text-muted', '--text'].find((one) => color(one) === getComputedStyle(of).color);
					const word = line.querySelector('em');
					const { fontSize, fontWeight } = getComputedStyle(line.querySelector('b')!);
					return {
						symbol: token(line.querySelector('.t-step-sym')!),
						name: token(line.querySelector('b')!),
						word: word ? word.textContent : '',
						wordTone: word && token(word) === token(line.querySelector('b')!),
						letter: [fontSize, fontWeight],
						size: [mark.width, mark.height],
						apart: text.left - mark.right,
						level: Math.round((mark.top + mark.bottom - text.top - text.bottom) / 2),
						over: bar.top - line.getBoundingClientRect().bottom,
						box: [mark.left - outer.left, mark.top - outer.top, outer.bottom - bar.bottom, outer.height],
						background: getComputedStyle(box).backgroundColor === (() => { const probe = document.createElement('i'); probe.style.backgroundColor = 'var(--surface-alt)'; document.querySelector('.telar')!.append(probe); const { backgroundColor } = getComputedStyle(probe); probe.remove(); return backgroundColor; })()
					};
				});
				expect(found, statuses).toEqual({ symbol, name, word, wordTone: word ? true : null, letter: ['16px', '500'], size: [24, 24], apart: 8, level: 0, over: 12, box: [20, 16, 20, 76], background: true });
				expect((await read(page)).map((one) => one.line), statuses).toEqual(lines);
			} finally {
				await page.close();
			}
		}
	});

	it('is heard once: its steps in order, the one it is at among them, and not its line, which says to the eye the same', async () => {
		const page = await open({ layout: 'compact' });
		try {
			const heard = () => page.raw.locator('#piece').ariaSnapshot();
			const list = (...steps: string[]) => ['- list:', ...steps.map((step) => `  - listitem: ${step}`)].join('\n');
			expect(await heard()).toBe(list('Recibido, hecho', 'Revisión, en curso', 'Firma, pendiente', 'Entrega, pendiente'));
			expect(await page.raw.locator('#piece [aria-current="step"]').allTextContents()).toEqual(['Revisión, en curso']);
			// Also while it changes, with the text that leaves still there
			await page.raw.evaluate(() => (window as unknown as { __go: (next: string) => void }).__go('done,failed,waiting,waiting'));
			expect(await heard()).toBe(list('Recibido, hecho', 'Revisión, con error', 'Firma, pendiente', 'Entrega, pendiente'));
			expect(await page.raw.locator('.t-steps-line').innerText()).toMatch(/Revisión\s+con error/);
		} finally {
			await page.close();
		}
	});
});

describe('Steps as the process goes on', () => {
	it('keeps its height in every step, with short and long names, whatever its width is', async () => {
		const AHEAD = ['running,waiting,waiting,waiting', 'done,running,waiting,waiting', 'done,done,running,waiting', 'done,done,done,running', 'done,done,done,done', 'done,waiting,waiting,waiting'];
		const states = [...AHEAD, ...['failed', 'attention', 'paused'].flatMap((status) => AHEAD.filter((one) => one.includes('running')).map((one) => one.replace('running', status)))];
		for (const layout of ['vertical', 'horizontal', 'compact'])
			for (const names of ['Recibido|Revisión|Firma|Entrega', LONG, 'Documentos|Verificación|Comprobación de datos|Aprobación'])
				// With no detail too: its line is kept in the same place
				for (const details of layout === 'vertical' ? ['Lunes 14 de diciembre|Tarda de 2 a 3 días||', ''] : ['']) {
					const page = await open({ layout, names, details });
					try {
						const heights = await page.raw.evaluate(async (states) => {
							const piece = document.getElementById('piece')!;
							const found: Record<string, number[]> = {};
							const go = (window as unknown as { __go: (next: string) => void }).__go;
							for (const state of states) {
								go(state);
								await new Promise((done) => requestAnimationFrame(done));
								for (let width = 240; width <= 390; width += 3) {
									piece.style.width = `${width}px`;
									(found[width] ??= []).push(piece.getBoundingClientRect().height);
								}
							}
							return found;
						}, states);
						const changes = Object.entries(heights).filter(([, all]) => new Set(all).size > 1).map(([width, all]) => `${width}: ${[...new Set(all)].join(' ')}`);
						expect(changes, `${layout} ${names} ${details}`).toEqual([]);
					} finally {
						await page.close();
					}
				}
	}, 90000);

	it('keeps its height in compact also when the count gets wider, with twelve steps', async () => {
		const names = ['Solicitud recibida', 'Revisión de documentos', 'Firma del contrato', 'Comprobación de datos'];
		const all = Array.from({ length: 12 }, (_, i) => `${names[i % 4]} ${i + 1}`);
		const page = await open({ layout: 'compact', names: all.join('|'), statuses: all.map(() => 'waiting').join() }, 480);
		try {
			const changes = await page.raw.evaluate(async (count) => {
				const piece = document.getElementById('piece')!;
				const go = (window as unknown as { __go: (next: string) => void }).__go;
				const found: Record<number, Set<number>> = {};
				for (let at = 0; at <= count; at++)
					for (const status of at < count ? ['running', 'failed'] : ['done']) {
						go(Array.from({ length: count }, (_, i) => (i < at ? 'done' : i === at ? status : 'waiting')).join());
						await new Promise((done) => requestAnimationFrame(done));
						for (let width = 280; width <= 420; width++) {
							piece.style.width = `${width}px`;
							(found[width] ??= new Set()).add(piece.getBoundingClientRect().height);
						}
					}
				return Object.entries(found).filter(([, heights]) => heights.size > 1).map(([width, heights]) => `${width}: ${[...heights].join(' ')}`);
			}, all.length);
			expect(changes).toEqual([]);
			// The count stays at the end of the line, whatever its width is
			const off = await page.raw.evaluate(() => { const line = document.querySelector('.t-steps-line')!; const range = document.createRange(); range.selectNodeContents(line.querySelector('small > :not([data-count])')!); return line.getBoundingClientRect().right - range.getBoundingClientRect().right; });
			expect(off).toBeCloseTo(0, 0);
		} finally {
			await page.close();
		}
	});
});

/** Moves the process on, as a product does, and holds every animation it starts at its first frame. */
const go = (page: FixturePage, statuses: string, details?: string) =>
	page.raw.evaluate(async ({ statuses, details }) => {
		(window as unknown as { __go: (next: string, details?: string) => void }).__go(statuses, details);
		await Promise.resolve();
		for (const animation of document.getAnimations()) animation.pause();
	}, { statuses, details });

/** Lets what was held end. */
const finish = (page: FixturePage) =>
	page.raw.evaluate(async () => {
		for (const animation of document.getAnimations()) if (animation.effect!.getTiming().iterations !== Infinity) animation.finish();
		await new Promise((done) => setTimeout(done, 50));
	});

/** A motion token, in milliseconds. */
const motion = (page: FixturePage, name: string) => page.raw.evaluate((name) => { const value = getComputedStyle(document.querySelector('.telar')!).getPropertyValue(name).trim(); return parseFloat(value) * (value.endsWith('ms') ? 1 : 1000); }, name);

describe('Steps while a step is running', () => {
	const turning = (page: FixturePage) =>
		page.raw.evaluate(() =>
			document.getAnimations().map((animation) => {
				const effect = animation.effect as KeyframeEffect;
				const { duration, iterations, easing } = effect.getTiming();
				const steps = [...document.querySelectorAll('.t-steps > li')];
				return { name: (animation as CSSAnimation).animationName, on: effect.target!.tagName, step: steps.findIndex((step) => step.contains(effect.target)), duration, forever: iterations === Infinity, easing };
			})
		);

	it('turns the arc of the step it is at, at twice --motion-spin, and leaves its dot still; it stops when the process stops or ends', async () => {
		for (const layout of ['vertical', 'compact']) {
			// Two are running: only the first one is where the process is at
			const page = await open({ layout, statuses: 'done,running,running,waiting' });
			try {
				const spin = { name: 't-spin', on: 'path', step: layout === 'compact' ? -1 : 1, duration: 2 * (await motion(page, '--motion-spin')), forever: true, easing: 'linear' };
				expect(await turning(page), layout).toEqual([spin]);
				for (const statuses of ['done,paused,waiting,waiting', 'done,failed,running,waiting', 'done,done,done,done']) {
					await go(page, statuses);
					await finish(page);
					expect(await turning(page), `${layout} ${statuses}`).toEqual([]);
				}
				await go(page, 'done,done,running,waiting');
				await finish(page);
				expect((await turning(page)).map((one) => one.name), `${layout} again`).toEqual(['t-spin']);
			} finally {
				await page.close();
			}
		}
	});
});

describe('Steps when a step changes', () => {
	/** Of the symbols that share a place: which way each one goes and how much of it is seen, with everything held at a moment. */
	const symbolsAt = (page: FixturePage, place: string, at: number) =>
		page.raw.evaluate(
			({ place, at }) => {
				for (const animation of document.getAnimations()) if (animation.effect!.getTiming().iterations !== Infinity) animation.currentTime = at;
				return [...document.querySelectorAll(`${place} svg`)].map((svg) => ({
					way: svg.getAnimations().map((animation) => (animation as CSSAnimation).animationName).join() || 'still',
					opacity: Number(getComputedStyle(svg).opacity)
				}));
			},
			{ place, at }
		);

	it('takes the old symbol out and only then brings the new one in, in the same place', async () => {
		for (const [layout, place] of [['vertical', '.t-steps > li:nth-child(2) .t-step-sym'], ['compact', '.t-steps-line .t-step-sym']]) {
			const page = await open({ layout });
			try {
				const fast = await motion(page, '--motion-fast');
				const base = await motion(page, '--motion-base');
				await go(page, 'done,failed,waiting,waiting');
				const [first, before, turn, after] = [await symbolsAt(page, place, 0), await symbolsAt(page, place, fast / 2), await symbolsAt(page, place, fast), await symbolsAt(page, place, fast + base / 2)];
				expect(first, layout).toEqual([{ way: 't-act-out', opacity: 1 }, { way: 't-act-in', opacity: 0 }]);
				expect(before[0].opacity, layout).toBeGreaterThan(0);
				expect(before[0].opacity, layout).toBeLessThan(1);
				expect(before[1].opacity, layout).toBe(0);
				expect(turn.map((one) => one.opacity), layout).toEqual([0, 0]);
				expect(after[0].opacity, layout).toBe(0);
				expect(after[1].opacity, layout).toBeGreaterThan(0);
				const timing = await page.raw.evaluate((place) => [...document.querySelectorAll(`${place} svg`)].flatMap((svg) => svg.getAnimations().map((one) => { const { duration, delay } = one.effect!.getTiming(); return [duration, delay]; })), place);
				expect(timing, layout).toEqual([[fast, 0], [base, fast]]);
				const same = await page.raw.evaluate((place) => { const [a, b] = [...document.querySelectorAll<SVGElement>(`${place} svg`)].map((svg) => { svg.style.animation = 'none'; return svg.getBoundingClientRect(); }); return [a.left - b.left, a.top - b.top]; }, place);
				expect(same, layout).toEqual([0, 0]);
			} finally {
				await page.close();
			}
		}
	});

	it('keeps only the new symbol when it ends, and changes nothing in the steps that stay the same', async () => {
		const page = await open();
		try {
			await go(page, 'done,done,running,waiting');
			const ways = await page.raw.evaluate(() => [...document.querySelectorAll('.t-steps > li')].map((step) => step.querySelectorAll('svg').length));
			expect(ways).toEqual([1, 2, 2, 1]);
			await finish(page);
			expect(await page.raw.evaluate(() => [...document.querySelectorAll('.t-steps > li')].map((step) => step.querySelectorAll('svg').length))).toEqual([1, 1, 1, 1]);
			expect(await page.raw.evaluate(() => document.querySelectorAll('.is-leaving, .is-arriving').length)).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('changes its color in --motion-fast with --ease-out', async () => {
		for (const layout of ['vertical', 'horizontal', 'compact']) {
			const page = await open({ layout });
			try {
				const fast = await motion(page, '--motion-fast');
				const curve = await page.raw.evaluate(() => { const probe = document.createElement('i'); probe.style.transitionTimingFunction = 'var(--ease-out)'; document.querySelector('.telar')!.append(probe); const { transitionTimingFunction } = getComputedStyle(probe); probe.remove(); return transitionTimingFunction; });
				await go(page, 'done,failed,waiting,waiting');
				const colors = await page.raw.evaluate(() => {
					const found = document.getAnimations().filter((one) => /color/.test((one as CSSTransition).transitionProperty ?? '')).map((one) => {
						const effect = one.effect as KeyframeEffect;
						return { on: `${(effect.target as Element).className || effect.target!.tagName}${effect.pseudoElement ?? ''}`, duration: effect.getTiming().duration, delay: effect.getTiming().delay, easing: effect.getTiming().easing };
					});
					return found;
				});
				expect(colors.length, layout).toBeGreaterThan(1);
				for (const one of colors) expect(one, `${layout} ${one.on}`).toMatchObject({ duration: fast, delay: 0, easing: curve });
				expect(colors.some((one) => one.on.endsWith('::after')), `${layout}: the line`).toBe(true);
			} finally {
				await page.close();
			}
		}
	});

	it('slides the name in horizontal to make room for the symbol of the step that stopped it, and back', async () => {
		const page = await open({ layout: 'horizontal' });
		try {
			const base = await motion(page, '--motion-base');
			const slide = () => page.raw.evaluate(() => document.getAnimations().filter((one) => (one as CSSTransition).transitionProperty === 'translate').map((one) => [((one.effect as KeyframeEffect).target as Element).textContent!.split(',')[0], one.effect!.getTiming().duration]));
			await go(page, 'done,failed,waiting,waiting');
			expect(await slide()).toEqual([['Revisión', base]]);
			// Nothing had to leave first
			expect(await symbolsAt(page, '.t-steps > li:nth-child(2)', 0)).toEqual([{ way: 't-act-in', opacity: 0 }]);
			expect((await symbolsAt(page, '.t-steps > li:nth-child(2)', base / 2))[0].opacity).toBeGreaterThan(0);
			await finish(page);
			await go(page, 'done,running,waiting,waiting');
			expect(await slide()).toEqual([['Revisión', base]]);
			expect(await symbolsAt(page, '.t-steps > li:nth-child(2)', 0)).toEqual([{ way: 't-act-out', opacity: 1 }]);
			await finish(page);
			expect(await page.raw.evaluate(() => document.querySelectorAll('svg').length)).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('fades a text out and then the new one in: the detail in vertical and the line in compact', async () => {
		for (const [layout, place, texts] of [['vertical', 'li:nth-child(2) small', ['Dos días', 'Falta un dato']], ['compact', '.t-steps-now', ['Revisión', 'Revisión con error']]] as const) {
			const page = await open({ layout, details: 'Lunes|Dos días|Te avisamos|' });
			try {
				const fast = await motion(page, '--motion-fast');
				const base = await motion(page, '--motion-base');
				await go(page, 'done,failed,waiting,waiting', 'Lunes|Falta un dato|Te avisamos|');
				const found = await page.raw.evaluate((place) => [...document.querySelectorAll(`${place} > :is(.is-leaving, .is-arriving)`)].map((text) => ({ text: text.textContent, hidden: !!text.closest('[aria-hidden="true"]'), moves: text.getAnimations().map((one) => [(one as CSSAnimation).animationName, one.effect!.getTiming().duration, one.effect!.getTiming().delay]) })), place);
				// Of the two, a screen reader hears only the new one; of the line of compact, none
				expect(found, layout).toEqual([
					{ text: texts[0], hidden: true, moves: [['t-page-out', fast, 0]] },
					{ text: texts[1], hidden: layout === 'compact', moves: [['t-page-in', base, fast]] }
				]);
			} finally {
				await page.close();
			}
		}
	});

	it('goes on from what is seen when it changes again before it ends', async () => {
		const page = await open();
		try {
			const place = '.t-steps > li:nth-child(2) .t-step-sym';
			const fast = await motion(page, '--motion-fast');
			await go(page, 'done,failed,waiting,waiting');
			const half = await symbolsAt(page, place, fast / 2);
			// The cross was not seen yet: it never comes, and the arc keeps leaving from where it was
			await go(page, 'done,paused,waiting,waiting');
			const now = await page.raw.evaluate((place) => [...document.querySelectorAll(`${place} svg`)].map((svg) => ({ way: svg.getAnimations().map((one) => (one as CSSAnimation).animationName).join(), opacity: Number(getComputedStyle(svg).opacity), shapes: svg.children.length })), place);
			expect(now.map((one) => one.way)).toEqual(['t-act-out', 't-act-in']);
			expect(now[0].opacity).toBeCloseTo(half[0].opacity, 1);
			expect(now.map((one) => one.shapes)).toEqual([3, 3]);
			await finish(page);
			expect(await page.raw.evaluate((place) => document.querySelectorAll(`${place} svg`).length, place)).toBe(1);
			expect((await read(page))[1].name).toBe('text 500');
		} finally {
			await page.close();
		}
	});

	it('takes out what was still coming in from as much of it as was seen, with no jump', async () => {
		for (const [layout, places] of [['vertical', ['li:nth-child(2) .t-step-sym', 'li:nth-child(2) small']], ['horizontal', ['li:nth-child(2) b']], ['compact', ['.t-steps-line .t-step-sym', '.t-steps-now']]] as const)
			for (const part of [0.1, 0.5]) {
				const page = await open({ layout, details: 'Lunes|Dos días||' });
				try {
					const fast = await motion(page, '--motion-fast');
					const base = await motion(page, '--motion-base');
					const [first, second, wait] = {
						vertical: ['done,done,running,waiting', 'done,failed,waiting,waiting', fast] as const,
						// With nothing to take out, its symbol comes at once
						horizontal: ['done,failed,waiting,waiting', 'done,running,waiting,waiting', 0] as const,
						compact: ['done,paused,waiting,waiting', 'done,failed,waiting,waiting', fast] as const
					}[layout];
					/** What is seen of each thing in its place, by its number, with everything held at a moment. */
					const seen = (at?: number) =>
						page.raw.evaluate(
							({ places, at }) => {
								if (at !== undefined) for (const one of document.getAnimations()) if (one.effect!.getTiming().iterations !== Infinity) one.currentTime = at;
								return Object.fromEntries(places.flatMap((place) => [...document.querySelectorAll(`${place} [data-face]`)].map((face) => { const { opacity, transform } = getComputedStyle(face); return [(face as HTMLElement).dataset.face!, [Number(opacity), new DOMMatrix(transform).a]]; })));
							},
							{ places: [...places], at }
						);
					await go(page, first, 'Lunes|Listo||');
					const before = await seen(wait + base * part);
					const coming = Object.keys(before).filter((face) => before[face][0] > 0 && before[face][0] < 1);
					expect(coming.length, `${layout} ${part}`).toBe(places.length);
					await go(page, second, 'Lunes|Falta un dato||');
					let last = await seen();
					for (const face of coming) for (const what of [0, 1]) expect(last[face][what], `${layout} ${part}: at the change`).toBeCloseTo(before[face][what], 2);
					for (let at = 0; at <= fast; at += 10) {
						const now = await seen(at);
						for (const face of coming) for (const what of [0, 1]) expect(now[face][what], `${layout} ${part}: ${at} ms`).toBeLessThanOrEqual(last[face][what] + 0.001);
						last = now;
					}
					for (const face of coming) expect(last[face][0], `${layout} ${part}: at the end`).toBe(0);
				} finally {
					await page.close();
				}
			}
	});
});

describe('Steps while the process goes on', () => {
	/** What of its line each step has filled, in parts of one, and where the filled part starts. */
	const linesAt = (page: FixturePage, at: number) =>
		page.raw.evaluate((at) => {
			for (const animation of document.getAnimations()) if (animation.effect!.getTiming().iterations !== Infinity) animation.currentTime = at;
			return [...document.querySelectorAll('.t-steps > li')].map((step) => {
				const [top, right = top, bottom = top] = getComputedStyle(step, '::after').clipPath.replace(/^inset\(| round.*$|\)$/g, '').split(' ').map(parseFloat);
				return { top, right, bottom };
			});
		}, at);
	/** The transitions that fill a line: of which step, for how long and with which curve. */
	const fills = (page: FixturePage) =>
		page.raw.evaluate(() =>
			document
				.getAnimations()
				.filter((one) => (one as CSSTransition).transitionProperty === 'clip-path')
				.map((one) => {
					const effect = one.effect as KeyframeEffect;
					const { duration, delay, easing } = effect.getTiming();
					return { step: [...document.querySelectorAll('.t-steps > li')].indexOf(effect.target!), duration, delay, easing };
				})
		);

	it('fills the line of the step in the direction of the progress, with --motion-slide and --ease-fold', async () => {
		// In vertical the line goes from the step done to the next one; in a bar, the part of the step that starts fills in
		for (const [layout, filled, side] of [['vertical', 1, 'bottom'], ['horizontal', 2, 'right'], ['compact', 2, 'right']] as const) {
			const page = await open({ layout });
			try {
				const slide = await motion(page, '--motion-slide');
				const easing = await page.raw.evaluate(() => { const probe = document.createElement('i'); probe.style.transitionTimingFunction = 'var(--ease-fold)'; document.querySelector('.telar')!.append(probe); const { transitionTimingFunction } = getComputedStyle(probe); probe.remove(); return transitionTimingFunction; });
				await go(page, 'done,done,running,waiting');
				expect(await fills(page), layout).toEqual([{ step: filled, duration: slide, delay: 0, easing }]);
				const other = side === 'bottom' ? 'right' : 'bottom';
				const left = [];
				for (const at of [0, slide / 4, slide / 2, slide - 1]) {
					const line = (await linesAt(page, at))[filled];
					expect([line.top, line[other]], `${layout} at ${at}`).toEqual([0, 0]);
					left.push(line[side]);
				}
				expect(left[0], layout).toBe(100);
				expect(left, `${layout}: only forward`).toEqual([...left].sort((a, b) => b - a));
				expect(left[2], layout).toBeLessThan(left[1]);
				expect(left[3], layout).toBeLessThan(5);
			} finally {
				await page.close();
			}
		}
	});

	it('leaves the line as it was when a step stops the process', async () => {
		for (const layout of ['vertical', 'horizontal', 'compact']) {
			const page = await open({ layout });
			try {
				await go(page, 'done,failed,waiting,waiting');
				expect(await fills(page), layout).toEqual([]);
			} finally {
				await page.close();
			}
		}
	});
});

describe('Steps when the process ends', () => {
	/** When each step starts to turn green: its line and, in vertical, its symbol. */
	const greens = (page: FixturePage) =>
		page.raw.evaluate(() => {
			const steps = [...document.querySelectorAll('.t-steps > li')];
			const of = (test: (effect: KeyframeEffect, property: string) => boolean) =>
				document
					.getAnimations()
					.filter((one) => test(one.effect as KeyframeEffect, (one as CSSTransition).transitionProperty ?? ''))
					.map((one) => [steps.findIndex((step) => step.contains((one.effect as KeyframeEffect).target)), one.effect!.getTiming().delay])
					.sort(([a], [b]) => a - b);
			return {
				lines: of((effect, property) => property === 'background-color' && effect.pseudoElement === '::after'),
				symbols: of((effect, property) => property === 'color' && effect.target!.matches('.t-step .t-step-sym'))
			};
		});

	it('goes green through the steps in order, one --motion-stagger after another', async () => {
		for (const layout of ['vertical', 'horizontal', 'compact']) {
			const page = await open({ layout, statuses: 'done,done,done,running' });
			try {
				const stagger = await motion(page, '--motion-stagger');
				const inOrder = [0, 1, 2, 3].map((i) => [i, i * stagger]);
				await go(page, 'done,done,done,done');
				// The last step has no line in vertical
				expect(await greens(page), layout).toEqual({ lines: layout === 'vertical' ? inOrder.slice(0, 3) : inOrder, symbols: layout === 'vertical' ? inOrder : [] });
				await finish(page);
				expect((await read(page)).map((one) => one.line), layout).toEqual(['success', 'success', 'success', layout === 'vertical' ? undefined : 'success']);
			} finally {
				await page.close();
			}
		}
	});

	it('is one wave, only at the end: what changes later changes at once', async () => {
		const page = await open({ statuses: 'done,done,done,running' });
		try {
			await go(page, 'done,done,done,done');
			await finish(page);
			await go(page, 'done,done,done,running');
			expect((await greens(page)).symbols.map(([, delay]) => delay)).toEqual([0, 0, 0, 0]);
			await finish(page);
			await go(page, 'done,done,done,done');
			await finish(page);
			// Another tone for the whole piece, as when the theme changes, does not run through the steps
			await page.raw.evaluate(() => {
				document.querySelector<HTMLElement>('.t-steps')!.style.setProperty('--success', 'rgb(1, 2, 3)');
				for (const animation of document.getAnimations()) animation.pause();
			});
			const { lines, symbols } = await greens(page);
			expect(symbols.length).toBe(4);
			expect([...lines, ...symbols].map(([, delay]) => delay)).toEqual([0, 0, 0, 0, 0, 0, 0]);
		} finally {
			await page.close();
		}
	});
});

describe('Steps keeps its height and never bounces while it changes', () => {
	const RUNS = ['done,failed,waiting,waiting', 'done,done,running,waiting', 'done,done,done,done', 'running,waiting,waiting,waiting'];

	it.each(['vertical', 'horizontal', 'compact'])('at every moment of a change, in %s', async (layout) => {
		const page = await open({ layout, details: 'Lunes|Dos días|Te avisamos|' });
		try {
			// Where each movement starts, goes by its middle and ends, read from the tokens
			const [fast, base, slide, stagger] = [await motion(page, '--motion-fast'), await motion(page, '--motion-base'), await motion(page, '--motion-slide'), await motion(page, '--motion-stagger')];
			const last = Math.max(fast + base, slide + 3 * stagger);
			const moments = [0, stagger / 2, fast / 2, fast, base, fast + base / 2, fast + base, slide, last].sort((a, b) => a - b);
			const height = () => page.raw.evaluate(() => document.getElementById('piece')!.getBoundingClientRect().height);
			const before = await height();
			for (const statuses of RUNS) {
				await go(page, statuses);
				for (const at of moments) {
					const now = await page.raw.evaluate((at) => {
						for (const animation of document.getAnimations()) if (animation.effect!.getTiming().iterations !== Infinity) animation.currentTime = at;
						const scales = [...document.querySelectorAll('.t-step-sym svg')].map((svg) => new DOMMatrix(getComputedStyle(svg).transform).a);
						return { height: document.getElementById('piece')!.getBoundingClientRect().height, over: scales.filter((scale) => scale > 1.0001) };
					}, at);
					expect(now, `${statuses} at ${at}`).toEqual({ height: before, over: [] });
				}
				await finish(page);
				expect(await height(), `${statuses} after`).toBe(before);
			}
		} finally {
			await page.close();
		}
	});

	it('slides the name in horizontal with --ease-out straight to its place, never past it', async () => {
		const page = await open({ layout: 'horizontal' });
		try {
			const base = await motion(page, '--motion-base');
			const curve = await page.raw.evaluate(() => { const probe = document.createElement('i'); probe.style.transitionTimingFunction = 'var(--ease-out)'; document.querySelector('.telar')!.append(probe); const { transitionTimingFunction } = getComputedStyle(probe); probe.remove(); return transitionTimingFunction; });
			const place = () => page.raw.evaluate(() => { const { translate } = getComputedStyle(document.querySelector('.t-steps > li:nth-child(2) b')!); return translate === 'none' ? 0 : parseFloat(translate); });
			for (const statuses of ['done,failed,waiting,waiting', 'done,running,waiting,waiting']) {
				const from = await place();
				await go(page, statuses);
				const easing = await page.raw.evaluate(() => document.getAnimations().filter((one) => (one as CSSTransition).transitionProperty === 'translate').map((one) => one.effect!.getTiming().easing));
				expect(easing, statuses).toEqual([curve]);
				const places = [];
				for (let part = 0; part <= 20; part++) {
					await page.raw.evaluate((at) => { for (const one of document.getAnimations()) if (one.effect!.getTiming().iterations !== Infinity) one.currentTime = at; }, (base * part) / 20);
					places.push(await place());
				}
				await finish(page);
				const to = await place();
				expect(Math.abs(to - from), statuses).toBe(10);
				expect(places[0], statuses).toBeCloseTo(from, 1);
				// Each moment is as near of its place as the one before or nearer, and on the same side
				const left = places.map((at) => (to - at) * Math.sign(to - from));
				expect(left, statuses).toEqual([...left].sort((a, b) => b - a));
				expect(Math.min(...left), statuses).toBeGreaterThanOrEqual(0);
			}
		} finally {
			await page.close();
		}
	});
});

describe('Steps moves only when a step changes in sight', () => {
	it('is in its place when the page opens and when it is shown, and when it changed while hidden', async () => {
		for (const layout of ['vertical', 'horizontal', 'compact'])
			for (const statuses of ['done,failed,waiting,waiting', 'done,done,done,done']) {
				const page = await open({ layout, statuses: 'done,running,waiting,waiting' });
				try {
					const moving = () => page.raw.evaluate(async () => { await Promise.resolve(); return document.getAnimations().filter((one) => one.effect!.getTiming().iterations !== Infinity).length; });
					await page.raw.evaluate((statuses) => (window as unknown as { __mount: (statuses: string) => void }).__mount(statuses), statuses);
					expect(await moving(), `${layout} mounted`).toBe(0);
					expect(await page.raw.evaluate(() => document.querySelectorAll('.t-steps').length)).toBe(1);
					await page.raw.evaluate(async () => {
						document.getElementById('piece')!.style.display = 'none';
						(window as unknown as { __go: (next: string) => void }).__go('running,waiting,waiting,waiting');
						await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
						document.getElementById('piece')!.style.display = '';
					});
					expect(await moving(), `${layout} shown`).toBe(0);
				} finally {
					await page.close();
				}
			}
	});

	it('is drawn whole and in its place when its steps arrive after it, and when they leave and come back', async () => {
		const steps = 'done,failed,waiting,waiting';
		for (const layout of ['vertical', 'horizontal', 'compact']) {
			const details = 'Lunes|Falta un dato||';
			/** What it draws, without the number of each drawing, which only tells one from another. */
			const drawn = (page: FixturePage) => page.raw.evaluate(() => document.getElementById('piece')!.innerHTML.replace(/ data-face="\d+"|<!--.*?-->/g, ''));
			const direct = await open({ layout, details, statuses: steps });
			const wanted = await drawn(direct);
			await direct.close();
			const page = await open({ layout, details, statuses: '' });
			const errors: string[] = [];
			page.raw.on('pageerror', (error) => errors.push(error.message));
			try {
				const moves = async (statuses: string) => {
					await page.raw.evaluate((next) => (window as unknown as { __go: (next: string) => void }).__go(next), statuses).catch((error) => errors.push(String(error)));
					return page.raw.evaluate(() => document.getAnimations().filter((one) => one.effect!.getTiming().iterations !== Infinity).length);
				};
				for (const when of ['its steps arrive', 'they come back']) {
					expect(await moves(steps), `${layout}: ${when}`).toBe(0);
					expect(errors, `${layout}: ${when}`).toEqual([]);
					expect(await drawn(page), `${layout}: ${when}`).toBe(wanted);
					await moves('');
					expect(errors, `${layout}: they leave`).toEqual([]);
					expect(await page.raw.evaluate(() => document.querySelectorAll('#piece *').length), `${layout}: they leave`).toBe(0);
				}
				// All of them done from the start: green is there, it does not run through them
				expect(await moves('done,done,done,done'), `${layout}: done`).toBe(0);
				expect((await read(page)).map((one) => one.line), `${layout}: done`).toEqual(['success', 'success', 'success', layout === 'vertical' ? undefined : 'success']);
			} finally {
				await page.close();
			}
		}
	});

	it('changes with no movement at all with reduced motion', async () => {
		for (const layout of ['vertical', 'horizontal', 'compact']) {
			const page = await openFixture('StepsFixture', { width: 390, theme: behaviorThemes[0], reducedMotion: true, props: { layout, details: 'Lunes|Dos días||' } });
			try {
				for (const statuses of ['done,failed,waiting,waiting', 'done,done,running,waiting', 'done,done,done,done']) {
					await go(page, statuses);
					expect(await page.raw.evaluate(() => ({ moving: document.getAnimations().length, left: document.querySelectorAll('.is-leaving, .is-arriving').length })), `${layout} ${statuses}`).toEqual({ moving: 0, left: 0 });
				}
				expect((await read(page)).map((one) => one.line)).toEqual(['success', 'success', 'success', layout === 'vertical' ? undefined : 'success']);
			} finally {
				await page.close();
			}
		}
	});
});
