import type { Frame, Locator, Page } from 'playwright';
import { examplesOf } from './manual/documents';
import type { Block } from './manual/docs/types';

/** The files a block shows: the one of an example, or each state of a screen. */
export { examplesOf };
/** What a block says to read: its paragraph, or the sentence of each of its states. */
export const textsOf = (block: Block): string[] => (block.type === 'text' ? [block.text] : block.type === 'states' ? block.states.map((one) => one.text) : []);

/** The box of an example, or the one that shows a state once its pill is chosen. */
export async function exampleBox(page: Page, id: string): Promise<Locator> {
	const pill = page.locator(`[data-states] [id="demo-${id}"]`);
	if (!(await pill.count())) return page.locator(`[data-demo="${id}"]`);
	if ((await pill.getAttribute('aria-pressed')) !== 'true') await pill.click();
	return page.locator('[data-demo]').filter({ has: page.locator(`[data-states] [id="demo-${id}"][aria-pressed="true"]`) });
}

/** The window an example draws its piece in, once the piece is open and takes the hand of a person. */
export async function openPieceOf(page: Page, id: string): Promise<{ demo: Locator; frame: Frame }> {
	const demo = await exampleBox(page, id);
	const iframe = demo.locator('[data-stage] iframe');
	const inSight = () => iframe.evaluate((node) => node.scrollIntoView({ block: 'center' }));
	await inSight();
	const frame = (await (await iframe.elementHandle())!.contentFrame())!;
	// What loads over it may take it out of sight, where a window draws no frame to wait on
	const polling = { polling: 50 };
	await frame.waitForFunction(() => {
		const { file, turn } = (window.frameElement as HTMLElement).dataset;
		return document.querySelector<HTMLElement>('.telar:not([inert]) [data-drawn]')?.dataset.drawn === `${file} ${turn}`;
	}, undefined, polling);
	await inSight();
	// A sheet that has arrived comes to rest a moment after, where its place moves and not its transform
	await frame.waitForFunction(() => [...document.querySelectorAll('[aria-modal="true"]')].every((one) => one.getAnimations().length === 0 && (!one.matches('.t-sheet') || new DOMMatrix(getComputedStyle(one).transform).f === 0)), undefined, polling);
	return { demo, frame };
}
