import { describe, expect, it } from 'vitest';
import config from '../../vitest.config';

const test = (config as { test?: { exclude?: string[]; maxWorkers?: number | string } }).test ?? {};

describe('the configuration of the test suite', () => {
	it('leaves out the worktrees of .claude, so a run here never repeats the tests of another branch', () => {
		expect(test.exclude).toContain('.claude/**');
	});

	it('leaves out .gemba, so a run here never fails for the copies kept there of pieces Telar removed', () => {
		expect(test.exclude).toContain('.gemba/**');
	});

	it('runs a bounded number of workers, so the browser tests do not open one browser per core', () => {
		expect(typeof test.maxWorkers).toBe('number');
		expect(test.maxWorkers).toBeGreaterThan(0);
		expect(test.maxWorkers).toBeLessThanOrEqual(4);
	});
});
