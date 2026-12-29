import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';
import { examplesOf } from './drawn';
import type { Docs } from './manual/docs/types';
import { takesNoProps } from './manual/props';

afterAll(closeHarness);

const dir = fileURLToPath(new URL('./manual/docs/', import.meta.url));
const css = readFileSync(fileURLToPath(new URL('../../styles/telar.css', import.meta.url)), 'utf8');
const known = new Set([...css.matchAll(/\.([a-zA-Z][\w-]*)/g)].map((one) => one[1]));
const names = readdirSync(dir).filter((file) => file.endsWith('.ts') && file !== 'types.ts').map((file) => file.slice(0, -3));

describe.each(names)('the page of the board %s is written from its board and draws what it says', (name) => {
	const load = async () => (await import(`./manual/docs/${name}.ts`)).docs as Docs;
	const demos = (docs: Docs) => docs.sections.flatMap((section) => section.blocks.flatMap(examplesOf));
	/** Whether the page has a section of props: it starts with an example to try and a component of it declares some. */
	const hasProps = (docs: Docs) => docs.sections.some((section) => section.blocks.some((block) => block.type === 'try')) && docs.sections.flatMap((section) => section.components ?? []).some((one) => !takesNoProps(readFileSync(new URL(`../../components/${one}/${one}.svelte`, import.meta.url), 'utf8')));
	/** The boxes of the page: one for each example, and one for all the states of a screen. */
	const boxes = (docs: Docs) => docs.sections.flatMap((section) => section.blocks.flatMap((block) => (block.type === 'demo' || block.type === 'states' || block.type === 'try' ? [block.id] : [])));

	it('has only classes of Telar (and the states a piece sets, `is-…`), and every svg with its viewBox, in the code of its examples', async () => {
		for (const id of demos(await load())) {
			const code = readFileSync(join(dir, name, `${id}.svelte`), 'utf8');
			// A mock screen of the canvas carries the rules of its own classes in a `<style>`: its code runs as it is
			const own = new Set([...(/<style>([\s\S]*?)<\/style>/.exec(code)?.[1] ?? '').matchAll(/\.([a-zA-Z][\w-]*)/g)].map((one) => one[1]));
			const unknown = [...code.matchAll(/class="([^"]*)"/g)].flatMap((one) => one[1].split(/\s+/)).filter((one) => one && !one.startsWith('is-') && !known.has(one) && !own.has(one));
			expect(unknown, `${name}/${id}`).toEqual([]);
			expect(code, `${name}/${id}`).not.toMatch(/viewbox=/);
			// What the canvas wrote of its props, `{ name: … }`, is not left in an example. The people of AvatarGroup and the files of FileUpload are its own data
			expect(code.replace(/const people = \[[^\]]*\];|\bfiles(?: = \$state<FileItem\[\]>\(|: )\[[^\]]*\]/g, ''), `${name}/${id}`).not.toMatch(/<script[^>]*>[\s\S]*\{ name:/);
		}
	});

	it.each([['a desktop', { width: 1440, height: 900 }], ['a phone', { width: 390, height: 844, touch: true }]] as const)('draws its sections and its examples, inside the width, on %s', async (_, size) => {
		const docs = await load();
		const page = await openManual(`components/${name}`, { ...size });
		try {
			const titles = (await page.raw.locator('main h2:not([data-demo] *, [data-stage] *), main h3:not([data-demo] *, [data-stage] *)').allTextContents()).map((one) => one.replace(/\s*#$/, ''));
			expect(titles).toEqual([...docs.sections.map((one) => one.title), ...(hasProps(docs) ? ['Props'] : []), ...(docs.which ? ['Which one'] : []), ...(docs.rules ? ['Rules'] : [])]);
			expect(await page.raw.locator('[data-demo]').evaluateAll((all) => all.map((one) => one.getAttribute('data-demo')))).toEqual(boxes(docs));
			expect(await page.raw.locator('[data-states] .t-pill').count()).toBe(docs.sections.flatMap((one) => one.blocks).flatMap((block) => (block.type === 'states' ? block.states : [])).length);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
		} finally {
			await page.close();
		}
	}, 90000);
});
