import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/** `telar-<what>-<pid>-<random>`: the folders whose name says which process made them. */
const named = /^telar-[a-z]+(?:-[a-z]+)*-(\d+)-/;

/** A scratch folder in the temporary folder, named after the process that makes it, so a later run knows when it was left behind. */
export function scratchDir(what: string): string {
	return mkdtempSync(join(tmpdir(), `telar-${what}-${process.pid}-`));
}

function running(pid: number): boolean {
	try {
		process.kill(pid, 0);
		return true;
	} catch (error) {
		// EPERM: the process exists but belongs to someone else
		return (error as NodeJS.ErrnoException).code === 'EPERM';
	}
}

/**
 * Removes the scratch folders of a run that was stopped before it could remove them: the temporary folder may live in memory,
 * and they add up. A folder of a process that is still running, such as a run in another worktree, stays.
 */
export function sweepScratch(): void {
	for (const name of readdirSync(tmpdir())) {
		const pid = Number(named.exec(name)?.[1]);
		if (pid && !running(pid)) rmSync(join(tmpdir(), name), { recursive: true, force: true });
	}
}

/** The number of a process that already ended, to stand for a run that was stopped. */
export function endedPid(): number {
	return spawnSync(process.execPath, ['-e', '']).pid ?? 0;
}

/** Every run starts by clearing what a stopped run left (vitest `globalSetup`). */
export default function setup(): void {
	sweepScratch();
}
