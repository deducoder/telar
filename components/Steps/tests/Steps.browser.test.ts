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
				{ symbol: 'info 24x24', name: 'text 400', line: 'info' },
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

	it('keeps the color only in the step that stopped it: danger if it failed, warning if it has one, none if it is paused', async () => {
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
			['done,running,waiting,scheduled', ['info', 'info', 'empty', 'empty'], ['text-muted 400', 'text 500', 'text-muted 400', 'text-muted 400']],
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

	it('puts a symbol of 16 beside the first line of the name, 4 from it and inside its step, also with long names on a small phone', async () => {
		for (const width of [390, 320])
			for (const names of ['Recibido|Revisión|Firma|Entrega', LONG])
				for (const place of [0, 1, 3]) {
					const statuses = [0, 1, 2, 3].map((i) => (i < place ? 'done' : i === place ? 'failed' : 'waiting')).join();
					const page = await open({ layout: 'horizontal', statuses, names }, width);
					try {
						const at = await page.raw.evaluate((place) => {
							const step = document.querySelectorAll('.t-steps > li')[place];
							const [box, symbol, name] = [step, step.querySelector('.t-step-sym')!, step.querySelector('b')!].map((el) => el.getBoundingClientRect());
							return { size: [symbol.width, symbol.height], apart: name.left - symbol.right, level: symbol.top - name.top, left: symbol.left - box.left, right: box.right - name.right, page: document.documentElement.scrollWidth - innerWidth };
						}, place);
						const which = `${names} ${width} ${place}`;
						expect(at.size, which).toEqual([16, 16]);
						expect(at.apart, which).toBeCloseTo(4, 1);
						expect(at.level, which).toBeCloseTo(0, 1);
						expect(at.left, which).toBeGreaterThanOrEqual(-0.1);
						expect(at.right, which).toBeGreaterThanOrEqual(-0.1);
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
			['done,running,waiting,waiting', '--info', '--text', '', ['info', 'info', 'empty', 'empty']],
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
});

describe('Steps as the process goes on', () => {
	it('keeps its height in every step, with short and long names, whatever its width is', async () => {
		const AHEAD = ['running,waiting,waiting,waiting', 'done,running,waiting,waiting', 'done,done,running,waiting', 'done,done,done,running', 'done,done,done,done', 'done,waiting,waiting,waiting'];
		const states = [...AHEAD, ...['failed', 'attention', 'paused'].flatMap((status) => AHEAD.filter((one) => one.includes('running')).map((one) => one.replace('running', status)))];
		for (const layout of ['vertical', 'horizontal', 'compact'])
			for (const names of ['Recibido|Revisión|Firma|Entrega', LONG, 'Documentos|Verificación|Comprobación de datos|Aprobación'])
				// With no detail too: what is left says that it is on hold in the same place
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
	});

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
const go = (page: FixturePage, statuses: string) =>
	page.raw.evaluate(async (statuses) => {
		(window as unknown as { __go: (next: string) => void }).__go(statuses);
		await Promise.resolve();
		for (const animation of document.getAnimations()) animation.pause();
	}, statuses);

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
