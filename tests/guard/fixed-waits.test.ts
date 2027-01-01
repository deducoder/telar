import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { fixedWaits } from './fixed-waits';
import { scratchDir } from './scratch';

const root = fileURLToPath(new URL('../../', import.meta.url));
const temporary: string[] = [];
const PROBE = 'components/Probe/tests/Probe.browser.test.ts';

/** A repository with these files. */
function repository(files: Record<string, string>): string {
	const dir = scratchDir('fixed-waits');
	temporary.push(dir);
	for (const [path, content] of Object.entries(files)) {
		mkdirSync(dirname(join(dir, path)), { recursive: true });
		writeFileSync(join(dir, path), content);
	}
	return dir;
}
/** Where the waits that do not say their reason are: `file:line`. */
const places = (dir: string) => fixedWaits(dir).map((one) => one.split(' ')[0]);

afterEach(() => {
	for (const dir of temporary.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe('the tests of Telar', () => {
	it('wait no fixed time without saying why', () => {
		expect(fixedWaits(root)).toEqual([]);
	});
});

describe('a wait of a fixed time', () => {
	it('is told with its file, its line and what to use instead', () => {
		const [told, ...others] = fixedWaits(repository({ [PROBE]: "it('opens', async () => {\n\tawait page.raw.waitForTimeout(600);\n});\n" }));
		expect(others).toEqual([]);
		expect(told).toContain(`${PROBE}:2 waits a fixed time`);
		for (const instead of ['expect.poll', 'waitForFunction', 'vi.waitFor', 'currentTime']) expect(told).toContain(instead);
	});

	it('is found in a timer with a time, in one line, in several, in a string the page runs and with the timers of Node', () => {
		const dir = repository({
			[PROBE]: [
				'await new Promise((done) => setTimeout(done, 400));',
				'setTimeout(() => {',
				"\tclose('a, b)');",
				'}, wait);',
				'await page.evaluate(`new Promise((done) => setTimeout(done, ${stall}))`);',
				'await setTimeout(250);'
			].join('\n')
		});
		expect(places(dir)).toEqual([1, 2, 5, 6].map((line) => `${PROBE}:${line}`));
	});

	it('is not a timer without a time, which only lets the turn end, nor one named in a comment', () => {
		const dir = repository({
			[PROBE]: [
				'await new Promise((done) => setTimeout(done));',
				'await new Promise((done) => setTimeout(done, 0));',
				'requestAnimationFrame(() => setTimeout(() => done([a, b])));',
				'// page.waitForTimeout(600) read it too early',
				'/** Never `setTimeout(done, 600)`. */',
				'await settled(page); // not waitForTimeout(600)'
			].join('\n')
		});
		expect(fixedWaits(dir)).toEqual([]);
	});

	it('is found in the timers of Node with any time, a name or a sum included', () => {
		const dir = repository({
			[PROBE]: ["import { setTimeout } from 'node:timers/promises';", 'await setTimeout(SETTLE);', 'await setTimeout(2 * 1000);', 'await setTimeout(0);', 'await setTimeout();'].join('\n')
		});
		expect(places(dir)).toEqual([2, 3].map((line) => `${PROBE}:${line}`));
	});

	it('is found after a function that writes a template, with brackets in its text or in its values', () => {
		const dir = repository({ [PROBE]: ['setTimeout(() => log(`a)`), 300);', 'setTimeout(() => log(`(${of({ a: `}` })}`), 300);', 'setTimeout(() => log(`a, b)`));'].join('\n') });
		expect(places(dir)).toEqual([1, 2].map((line) => `${PROBE}:${line}`));
	});

	it('is found after a function with a comment that has brackets or an apostrophe', () => {
		const dir = repository({ [PROBE]: ['setTimeout(() => {', "\t// a) it doesn't wait", '\tclose(); /* b) */', '}, 300);', 'setTimeout(done, 0 /* the turn */);'].join('\n') });
		expect(places(dir)).toEqual([`${PROBE}:1`]);
	});

	it('is told once with every line that writes it the same', () => {
		const wait = 'await page.waitForTimeout(600);';
		expect(fixedWaits(repository({ [PROBE]: `${wait}\n${wait}` }))).toEqual([expect.stringContaining(`${PROBE}:1, 2 waits`)]);
	});

	it('is looked for in the tests and in what helps them, not in the pieces nor in what a person tries', () => {
		const wait = 'await page.waitForTimeout(600);';
		const dir = repository({
			'components/Probe/Probe.svelte': 'setTimeout(close, 600);',
			'components/shared/timer.ts': 'setTimeout(close, 600);',
			'components/Probe/tests/helper.ts': wait,
			'styles/probe.browser.test.ts': wait,
			'testing/probe.test.ts': wait,
			'tests/browser/fixtures/Probe.svelte': 'setTimeout(done, 50);',
			'tests/browser/scenarios/Probe.svelte': 'setTimeout(saved, 900);',
			'tests/browser/helper.ts': wait,
			'tests/playground/manual/scroll.ts': 'setTimeout(go, 600);',
			'tests/playground/manual/Page.svelte': 'setTimeout(go, 600);',
			'tests/playground/manual.test.ts': wait
		});
		expect(places(dir)).toEqual(['components/Probe/tests/helper.ts:1', 'styles/probe.browser.test.ts:1', 'testing/probe.test.ts:1', 'tests/browser/fixtures/Probe.svelte:1', 'tests/browser/helper.ts:1', 'tests/playground/manual.test.ts:1']);
	});
});

describe('a wait that says its reason', () => {
	const wait = 'await page.waitForTimeout(600);';

	it('is allowed, with the reason in its line or in the one above', () => {
		const dir = repository({ [PROBE]: `${wait} // fixed wait: the help comes after half a second\n// fixed wait: a hold is a hold only after its time\n${wait}` });
		expect(fixedWaits(dir)).toEqual([]);
	});

	it('is not one with the reason left empty, nor one two lines below a reason', () => {
		const dir = repository({ [PROBE]: `${wait} // fixed wait:\n// fixed wait: \n${wait}\n// fixed wait: the time of a hold\nhold();\n${wait}` });
		expect(fixedWaits(dir).join()).toContain(`${PROBE}:1 waits`);
		expect(fixedWaits(dir).join()).toContain(`${PROBE}:3, 6 waits`);
	});

	it('is told how to say it', () => {
		expect(fixedWaits(repository({ [PROBE]: wait }))[0]).toContain('// fixed wait: <reason>');
	});
});
