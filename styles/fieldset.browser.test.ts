import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

for (const theme of behaviorThemes) {
	describe(`a group of options with its name and its help (${theme})`, () => {
		it('titles the group in the type of titles with no border or padding of the browser, with its help under the name and before the options', async () => {
			const page = await openFixture('FieldsetFixture', { theme, width: 390, height: 844 });
			try {
				const read = await page.raw.evaluate(() => {
					const group = document.querySelector('#f1')!, legend = group.querySelector('legend')!, help = group.querySelector('.t-help')!, first = group.querySelector('.t-choice')!;
					const title = document.querySelector('#s1 h4')!;
					const g = getComputedStyle(group), l = getComputedStyle(legend), t = getComputedStyle(title);
					const box = (node: Element) => node.getBoundingClientRect();
					return {
						type: [l.fontFamily === t.fontFamily, l.fontSize === t.fontSize, l.lineHeight === t.lineHeight, l.fontWeight === t.fontWeight],
						frame: [g.borderTopWidth, g.paddingTop, g.paddingLeft, g.marginLeft],
						atLeft: Math.round(box(legend).left - box(group).left),
						atTop: Math.round(box(legend).top - box(group).top),
						order: box(legend).bottom <= box(help).top && box(help).bottom <= box(first).top,
						helpGap: Math.round(box(help).top - box(legend).bottom),
						optionsGap: Math.round(box(first).top - box(help).bottom),
						sectionHelp: (() => {
							const s = document.createElement('section');
							s.className = 't-section';
							s.innerHTML = '<h4>T</h4><p class="t-help">H</p><span>X</span>';
							document.querySelector('form')!.append(s);
							const gaps = [Math.round(box(s.children[1]).top - box(s.children[0]).bottom), Math.round(box(s.children[2]).top - box(s.children[1]).bottom)];
							s.remove();
							return gaps;
						})()
					};
				});
				expect(read.type).toEqual([true, true, true, true]);
				expect(read.frame).toEqual(['0px', '0px', '0px', '0px']);
				expect([read.atLeft, read.atTop]).toEqual([0, 0]);
				expect(read.order).toBe(true);
				// The name, its help and the options keep the room of a section with its title and its help
				expect([read.helpGap, read.optionsGap]).toEqual(read.sectionHelp);
			} finally {
				await page.close();
			}
		});

		it('leaves between two groups the same room as between two sections of a form', async () => {
			const page = await openFixture('FieldsetFixture', { theme, width: 390, height: 844 });
			try {
				const gaps = await page.raw.evaluate(() => {
					const gap = (a: string, b: string) => Math.round(document.querySelector(b)!.getBoundingClientRect().top - document.querySelector(a)!.getBoundingClientRect().bottom);
					return { sections: gap('#s1', '#s2'), groups: gap('#f1', '#f2') };
				});
				expect(gaps.groups).toBe(gaps.sections);
			} finally {
				await page.close();
			}
		});

		it('names the group of an option for a screen reader', async () => {
			const page = await openFixture('FieldsetFixture', { theme, width: 390, height: 844 });
			try {
				const group = page.raw.getByRole('group', { name: 'Entrega' });
				expect(await group.getByRole('radio', { name: 'Para recoger' }).count()).toBe(1);
			} finally {
				await page.close();
			}
		});
	});
}
