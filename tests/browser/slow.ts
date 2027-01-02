import { spawn, spawnSync } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

/**
 * Runs the whole suite as a slow machine, in Chromium and in WebKit: each part of it has one core for its two browsers, so a page
 * draws late and far apart, as on the machine that publishes. `npm run test:slow`, with `--engine=webkit` for one engine and
 * `--shard=1/3` for a share of the parts.
 */

const ENGINES = ['chromium', 'webkit'] as const;
type Engine = (typeof ENGINES)[number];
/** In how many parts each engine is split. */
const PARTS = 12;
/** How many run at once: with eight the machine ran out of memory. */
const AT_ONCE = 4;

export interface Part {
	engine: Engine;
	/** From 1 to `PARTS`. */
	part: number;
}
interface Asked {
	engines: readonly Engine[];
	share: number;
	of: number;
}
interface Ended {
	part: Part;
	/** What it ended with: nothing when it was stopped. */
	code: number | null;
	output: string;
}

export function asked(args: string[]): Asked {
	const given: Asked = { engines: ENGINES, share: 1, of: 1 };
	for (const arg of args) {
		const engine = ENGINES.find((one) => arg === `--engine=${one}`);
		const [share, of] = (/^--shard=(\d+)\/(\d+)$/.exec(arg) ?? []).slice(1).map(Number);
		if (engine) given.engines = [engine];
		else if (share >= 1 && share <= of && of <= PARTS) Object.assign(given, { share, of });
		else throw new Error(`${arg} is not --engine=${ENGINES.join(' or --engine=')}, nor --shard=<n>/<of> up to ${PARTS}`);
	}
	return given;
}

/** The parts to run, one of each engine in turn. */
export const partsOf = ({ engines, share, of }: Asked): Part[] =>
	Array.from({ length: PARTS }, (_, at) => at + 1)
		.filter((part) => part % of === share % of)
		.flatMap((part) => engines.map((engine) => ({ engine, part })));

/** The cores to use, far from each other: two that are together can be the same one. */
export function coresFor(count: number): number[] {
	const lanes = Math.min(AT_ONCE, count);
	return Array.from({ length: lanes }, (_, at) => Math.floor((at * count) / lanes));
}

export function commandOf({ engine, part }: Part, core: number) {
	const vitest = fileURLToPath(new URL('../../node_modules/vitest/vitest.mjs', import.meta.url));
	const only = engine === 'webkit' ? ['.browser.test'] : [];
	return {
		command: 'taskset',
		args: ['-c', String(core), process.execPath, vitest, 'run', ...only, '--maxWorkers=2', `--shard=${part}/${PARTS}`],
		env: { ...process.env, TELAR_ENGINE: engine, NO_COLOR: '1' } as NodeJS.ProcessEnv
	};
}

/** Each core takes the next part as it ends one. One that fails stops no other. */
export async function runAll(parts: Part[], cores: number[], run: (part: Part, core: number) => Promise<Ended>): Promise<Ended[]> {
	const left = [...parts];
	const ended: Ended[] = [];
	await Promise.all(
		cores.map(async (core) => {
			for (let part = left.shift(); part; part = left.shift()) ended.push(await run(part, core));
		})
	);
	return ended;
}

const nameOf = ({ engine, part }: Part) => `${engine} ${part}/${PARTS}`;
const summary = ({ part, code, output }: Ended) => `${nameOf(part)} ${/^ +Tests +(.*)$/m.exec(output)?.[1] ?? (code === 0 ? 'ended' : 'did not end')}`;

/** What failed, each test once under its part. With nothing that ran there is nothing that passed. */
export function report(ended: Ended[]): { failed: boolean; text: string } {
	const wrong = ended.filter((one) => one.code !== 0);
	const lines = wrong.flatMap((one) => [summary(one), ...new Set(one.output.match(/^ FAIL .*$/gm))]);
	return { failed: !ended.length || wrong.length > 0, text: wrong.length ? lines.join('\n') : `${ended.length} parts passed` };
}

const start = (part: Part, core: number) =>
	new Promise<Ended>((done) => {
		const { command, args, env } = commandOf(part, core);
		const child = spawn(command, args, { cwd: fileURLToPath(new URL('../../', import.meta.url)), env, stdio: ['ignore', 'pipe', 'pipe'] });
		let output = '';
		for (const from of [child.stdout, child.stderr]) from.setEncoding('utf8').on('data', (text: string) => (output += text));
		child.on('close', (code) => {
			const ended = { part, code, output };
			// What a part that fails says goes whole, with each error; of one that passes, how many tests it ran
			console.log(code === 0 ? summary(ended) : `${output}\n${summary(ended)}`);
			done(ended);
		});
	});

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	try {
		const parts = partsOf(asked(process.argv.slice(2)));
		if (spawnSync('taskset', ['--version']).error) throw new Error('npm run test:slow needs taskset, of Linux (util-linux), to hold each part in one core');
		const { failed, text } = report(await runAll(parts, coresFor(availableParallelism()), start));
		console.log(`\n${text}`);
		process.exitCode = failed ? 1 : 0;
	} catch (error) {
		console.error((error as Error).message);
		process.exitCode = 1;
	}
}
