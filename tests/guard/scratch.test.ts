import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import setup, { endedPid, scratchDir, sweepScratch } from './scratch';

const made: string[] = [];
afterEach(() => {
	for (const dir of made.splice(0)) rmSync(dir, { recursive: true, force: true });
});

function folder(name: string): string {
	const dir = join(tmpdir(), name);
	mkdirSync(dir, { recursive: true });
	made.push(dir);
	return dir;
}

describe('scratch folders of a run', () => {
	it('carry the process that made them in their name', () => {
		const dir = scratchDir('probe');
		made.push(dir);
		expect(existsSync(dir)).toBe(true);
		expect(basename(dir).startsWith(`telar-probe-${process.pid}-`)).toBe(true);
	});

	it('are removed by the next run once the process that made them is gone', () => {
		const left = folder(`telar-probe-${endedPid()}-stopped`);
		sweepScratch();
		expect(existsSync(left)).toBe(false);
	});

	it('are removed too when what they are for is written with a hyphen', () => {
		const left = folder(`telar-two-words-${endedPid()}-stopped`);
		sweepScratch();
		expect(existsSync(left)).toBe(false);
	});

	it('stay while the process that made them is still running', () => {
		const mine = scratchDir('probe');
		made.push(mine);
		sweepScratch();
		expect(existsSync(mine)).toBe(true);
	});

	it('leave alone a folder whose name carries no process', () => {
		const other = folder('telar-probe-noprocess');
		sweepScratch();
		expect(existsSync(other)).toBe(true);
	});

	it('are cleared at the start of every run', () => {
		const config = readFileSync(new URL('../../vitest.config.ts', import.meta.url), 'utf8');
		expect(config).toMatch(/globalSetup: \['tests\/guard\/scratch\.ts'/);
		const left = folder(`telar-probe-${endedPid()}-stopped`);
		setup();
		expect(existsSync(left)).toBe(false);
	});
});
