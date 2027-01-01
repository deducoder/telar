import type { FixturePage } from './harness';

type Asked = { __asked?: (() => void)[] };

/** For a fixture: what its product takes, as a server that saves. It lasts until the test answers with `answers`, never a time. */
export const product = () => new Promise<void>((done) => ((window as unknown as Asked).__asked ??= []).push(done));

/** What answers it, for a test that does it from the page. */
export const ANSWER = 'window.__asked.shift()()';

/** For a test: answers the first thing the product of the fixture is waiting for, once it has asked for it. */
export async function answers(page: FixturePage): Promise<void> {
	await page.raw.waitForFunction(() => !!(window as unknown as Asked).__asked?.length);
	await page.raw.evaluate((answer) => new Function(answer)(), ANSWER);
}
