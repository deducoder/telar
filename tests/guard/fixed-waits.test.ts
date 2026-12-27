import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { LIST, fixedWaits, grown, leftover, listed, listedInDevelop } from './fixed-waits';
import { scratchDir } from './scratch';

const root = fileURLToPath(new URL('../../', import.meta.url));
const temporary: string[] = [];
const PROBE = 'components/Probe/tests/Probe.browser.test.ts';

/** A repository with these files and this list of the waits it already had. */
function repository(files: Record<string, string>, list: Record<string, string[]> = {}): string {
	const dir = scratchDir('fixed-waits');
	temporary.push(dir);
	for (const [path, content] of Object.entries({ 'tests/guard/fixed-waits.json': JSON.stringify(list), ...files })) {
		mkdirSync(dirname(join(dir, path)), { recursive: true });
		writeFileSync(join(dir, path), content);
	}
	return dir;
}
/** Where the waits that are not in the list are: `file:line`. */
const places = (dir: string) => fixedWaits(dir).map((one) => one.split(' ')[0]);

afterEach(() => {
	for (const dir of temporary.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe('the tests of Telar', () => {
	it('add no wait of a fixed time to the ones they already had', () => {
		expect(fixedWaits(root)).toEqual([]);
	});

	it('keep in the list only the waits that are still there, and none that develop did not have', () => {
		expect(leftover(root)).toEqual([]);
		expect(grown(listed(root), listedInDevelop(root))).toEqual([]);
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

	it('is looked for in the tests and in what helps them, not in the pieces nor in the manual', () => {
		const wait = 'await page.waitForTimeout(600);';
		const dir = repository({
			'components/Probe/Probe.svelte': 'setTimeout(close, 600);',
			'components/shared/timer.ts': 'setTimeout(close, 600);',
			'components/Probe/tests/helper.ts': wait,
			'styles/probe.browser.test.ts': wait,
			'testing/probe.test.ts': wait,
			'tests/browser/helper.ts': wait,
			'tests/playground/manual/scroll.ts': 'setTimeout(go, 600);',
			'tests/playground/manual.test.ts': wait
		});
		expect(places(dir)).toEqual(['components/Probe/tests/helper.ts:1', 'styles/probe.browser.test.ts:1', 'testing/probe.test.ts:1', 'tests/browser/helper.ts:1', 'tests/playground/manual.test.ts:1']);
	});
});

describe('the list of the waits there already were', () => {
	const old = 'await page.waitForTimeout(600);';

	it('lets each one be where it was, even when its line moves', () => {
		expect(fixedWaits(repository({ [PROBE]: `\n\n\t${old}\n` }, { [PROBE]: [old] }))).toEqual([]);
	});

	it('does not let another one in, in the same file or in another', () => {
		const other = 'styles/probe.browser.test.ts';
		const dir = repository({ [PROBE]: `${old}\nawait page.waitForTimeout(700);`, [other]: old }, { [PROBE]: [old] });
		expect(places(dir)).toEqual([`${PROBE}:2`, `${other}:1`]);
	});

	it('names every line it can be when the new one is written as one of the list', () => {
		expect(fixedWaits(repository({ [PROBE]: `${old}\n${old}` }, { [PROBE]: [old] }))).toEqual([expect.stringContaining(`${PROBE}:1, 2 waits`)]);
	});

	it('has to lose a wait when its test loses it, so it cannot come back', () => {
		const dir = repository({ [PROBE]: old }, { [PROBE]: [old, old], 'styles/gone.test.ts': [old] });
		expect(leftover(dir)).toEqual([`Remove from ${LIST}, in ${PROBE}: ${old}`, `Remove from ${LIST}, in styles/gone.test.ts: ${old}`]);
	});

	it('cannot take a wait it did not have, but one can go with its test to another file', () => {
		const before = { [PROBE]: [old, old] };
		expect(grown({ [PROBE]: [old] }, before)).toEqual([]);
		expect(grown({ [PROBE]: [old], 'styles/moved.test.ts': [old] }, before)).toEqual([]);
		expect(grown({ [PROBE]: [old, old, old] }, before)).toEqual([`${LIST} can only get shorter, and it takes one more: ${old}`]);
		expect(grown({ [PROBE]: ['await page.waitForTimeout(5);'] }, before)).toHaveLength(1);
	});

	it('is compared with the one of develop where the branch left it, not with what develop did later', () => {
		const dir = repository({}, { [PROBE]: [old, old] });
		const git = (...args: string[]) => execFileSync('git', ['-c', 'user.name=telar', '-c', 'user.email=telar@example.com', ...args], { cwd: dir, stdio: 'pipe' });
		expect(listedInDevelop(dir)).toBeUndefined();
		git('init', '--quiet', '--initial-branch=develop');
		git('add', '.');
		git('commit', '--quiet', '-m', 'one');
		git('switch', '--quiet', '-c', 'branch');
		git('switch', '--quiet', 'develop');
		writeFileSync(join(dir, LIST), '{}');
		git('commit', '--quiet', '-am', 'two');
		git('switch', '--quiet', 'branch');
		expect(listedInDevelop(dir)).toEqual({ [PROBE]: [old, old] });
	});
});

describe('a wait that says its reason', () => {
	const wait = 'await page.waitForTimeout(600);';

	it('is allowed, with the reason in its line or in the one above, and out of the list', () => {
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
