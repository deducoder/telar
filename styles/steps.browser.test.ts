import { afterAll, describe, expect, it } from 'vitest';
import { behaviorThemes, closeHarness, openFixture } from '../tests/browser/harness';

afterAll(closeHarness);

describe('the steps written by hand with t-steps, as Tracker does', () => {
	it('draw a bar of 4 for each step, in the accent when it was reached and in danger where it stopped, with its name under it or hidden', async () => {
		const page = await openFixture('StepsStyleFixture', { theme: behaviorThemes[0] });
		try {
			const read = (id: string) =>
				page.raw.evaluate((id) => {
					const root = document.querySelector('.telar')!;
					const token = (name: string) => {
						const probe = document.createElement('i');
						probe.style.color = `var(${name})`;
						root.append(probe);
						const { color } = getComputedStyle(probe);
						probe.remove();
						return color;
					};
					const names = new Map(['--accent', '--danger', '--line', '--text', '--text-muted'].map((name) => [token(name), name]));
					return [...document.querySelectorAll(`#${id} > li`)].map((li) => {
						const bar = getComputedStyle(li, '::before');
						const name = li.querySelector('span')!;
						const text = getComputedStyle(name);
						const box = name.getBoundingClientRect();
						return {
							bar: [names.get(bar.backgroundColor), bar.height, bar.position],
							fill: getComputedStyle(li, '::after').content,
							name: [names.get(text.color), text.fontSize, text.lineHeight, text.fontWeight, text.textAlign],
							height: Math.round(li.getBoundingClientRect().height),
							seen: box.width > 1
						};
					});
				}, id);
			const step = (bar: string, color: string, weight: string, seen: boolean, height: number) => ({
				bar: [bar, '4px', 'static'],
				fill: 'none',
				name: [color, '12px', '16px', weight, 'center'],
				height,
				seen
			});
			for (const [id, seen, height] of [['names', true, 28], ['compact', false, 4]] as const)
				expect(await read(id), id).toEqual([
					step('--accent', '--text-muted', '400', seen, height),
					step('--accent', '--text', '500', seen, height),
					step('--danger', '--danger', '500', seen, height),
					step('--line', '--text-muted', '400', seen, height)
				]);
		} finally {
			await page.close();
		}
	});
});
