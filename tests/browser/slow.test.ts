import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { asked, commandOf, coresFor, partsOf, report, runAll, type Part } from './slow';

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const names = (parts: Part[]) => parts.map(({ engine, part }) => `${engine} ${part}`).sort();

describe('the suite as a slow machine', () => {
	it('runs with one command', () => {
		expect(JSON.parse(readFileSync(here('../../package.json'), 'utf8')).scripts['test:slow']).toBe('node tests/browser/slow.ts');
	});

	it('runs every part of the two engines once: all the tests in Chromium and the ones of the browser in WebKit', () => {
		const parts = partsOf(asked([]));
		expect(names(parts)).toEqual(['chromium', 'webkit'].flatMap((engine) => Array.from({ length: 12 }, (_, at) => `${engine} ${at + 1}`)).sort());
		for (const one of parts) {
			const { args, env } = commandOf(one, 3);
			expect(env.TELAR_ENGINE).toBe(one.engine);
			expect(args).toContain(`--shard=${one.part}/12`);
			expect(args.includes('.browser.test')).toBe(one.engine === 'webkit');
		}
	});

	it('runs only one engine, or a share of the parts, and the shares make the whole', () => {
		expect(new Set(partsOf(asked(['--engine=webkit'])).map((one) => one.engine))).toEqual(new Set(['webkit']));
		const shares = [1, 2, 3].map((at) => partsOf(asked([`--shard=${at}/3`])));
		expect(shares.map((one) => one.length)).toEqual([8, 8, 8]);
		expect(names(shares.flat())).toEqual(names(partsOf(asked([]))));
	});

	it.each(['--engine=firefox', '--shard=4/3', '--shard=0/3', '--shard=1/13', '--shard=x', '--motor=webkit'])('does not run with %s, and says so', (arg) => {
		expect(() => asked([arg])).toThrow(arg);
	});

	it('gives each part one core with two browsers and never runs a test again', () => {
		const { command, args } = commandOf(partsOf(asked([]))[0], 3);
		expect([command, ...args.slice(0, 2)]).toEqual(['taskset', '-c', '3']);
		expect(args).toContain('--maxWorkers=2');
		expect(args.join(' ')).not.toContain('retry');
	});

	it('takes up to four cores, apart from each other, and no more than there are', () => {
		expect(coresFor(20)).toEqual([0, 5, 10, 15]);
		expect(coresFor(4)).toEqual([0, 1, 2, 3]);
		expect(coresFor(2)).toEqual([0, 1]);
	});

	it('runs every part, one at a time in each core, also after one that fails', async () => {
		const busy = new Set<number>();
		const ran: Part[] = [];
		const parts = partsOf(asked([]));
		const ended = await runAll(parts, [0, 5, 10], async (part, core) => {
			expect(busy.has(core)).toBe(false);
			busy.add(core);
			ran.push(part);
			await new Promise((done) => setTimeout(done));
			busy.delete(core);
			return { part, code: part === parts[1] ? 1 : 0, output: '' };
		});
		expect(names(ran)).toEqual(names(parts));
		expect(ended.filter((one) => one.code !== 0).map((one) => one.part)).toEqual([parts[1]]);
	});

	it('names each test that failed and each part that did not end, and fails for any of them', () => {
		const [one, other, last] = partsOf(asked([]));
		const ok = { part: one, code: 0, output: '      Tests  3 passed (3)\n' };
		expect(report([ok]).failed).toBe(false);
		const fails = report([ok, { part: other, code: 1, output: ' FAIL  a.browser.test.ts > it moves\nAssertionError: 1\n FAIL  a.browser.test.ts > it moves\n      Tests  1 failed (1)\n' }]);
		expect(fails.failed).toBe(true);
		expect(fails.text.match(/a\.browser\.test\.ts > it moves/g)).toHaveLength(1);
		expect(fails.text).toContain(`${other.engine} ${other.part}/12`);
		const stopped = report([ok, { part: last, code: null, output: '' }]);
		expect(stopped.failed).toBe(true);
		expect(stopped.text).toContain(`${last.engine} ${last.part}/12 did not end`);
		expect(report([]).failed).toBe(true);
	});

	it('says what it needs where there is no taskset, and runs nothing', () => {
		const { status, stderr, stdout } = spawnSync(process.execPath, [here('slow.ts')], { encoding: 'utf8', env: { ...process.env, PATH: '/nowhere' } });
		expect(status).toBe(1);
		expect(stderr).toContain('taskset');
		expect(stdout).toBe('');
	});

	it.runIf(process.platform === 'linux')('holds what it runs in its core', () => {
		const { command, args } = commandOf(partsOf(asked([]))[0], 0);
		const seen = execFileSync(command, [...args.slice(0, 2), process.execPath, '-p', 'os.availableParallelism()'], { encoding: 'utf8' });
		expect(seen.trim()).toBe('1');
	});
});
