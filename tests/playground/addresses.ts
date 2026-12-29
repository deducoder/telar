import { openManual } from '../browser/harness';

/**
 * Opens each address a page of components had and fails unless it leads to its topic, in sight: `sections` are the ones of its titles
 * (`#answers`), and `demos` the ones of its examples, in the page (`#demo-answers`) and on a screen of their own (`?screen=…/answers`).
 * An example that is still drawn (`''`) keeps both.
 */
export async function addressesLead(path: string, { sections, demos }: { sections: Record<string, string>; demos: Record<string, string> }): Promise<void> {
	const page = await openManual('start', { width: 1440, height: 900, reducedMotion: true });
	const home = page.raw.url();
	const wrong: string[] = [];
	const open = async (old: string) => {
		await page.raw.goto('about:blank');
		await page.raw.goto(new URL(old, home).href);
		await page.raw.waitForSelector('html[data-ready="1"]', { state: 'attached' });
	};
	try {
		const inPage = { ...sections, ...Object.fromEntries(Object.entries(demos).map(([id, now]) => [`demo-${id}`, now || `demo-${id}`])) };
		const moved = Object.entries(demos).filter(([, now]) => now);
		for (const [old, now] of [...Object.entries(inPage).map(([id, now]) => [`?doc=${path}#${id}`, now]), ...moved.map(([id, now]) => [`?screen=${path}/${id}`, now])]) {
			await open(old);
			const there = await page.raw
				.waitForFunction(([path, now]) => {
					const box = document.getElementById(now)?.getBoundingClientRect();
					return location.search === `?doc=${path}` && location.hash === `#${now}` && box && box.top >= 0 && box.top < innerHeight;
				}, [path, now], { timeout: 10000 })
				.then(() => true, () => false);
			if (!there) wrong.push(`${old} does not lead to #${now}`);
		}
		for (const [id] of Object.entries(demos).filter(([, now]) => !now)) {
			await open(`?screen=${path}/${id}`);
			if (!(await page.raw.locator('.t-field').count())) wrong.push(`?screen=${path}/${id} draws no example`);
		}
	} finally {
		await page.close();
	}
	if (wrong.length) throw new Error(wrong.join('\n'));
}
