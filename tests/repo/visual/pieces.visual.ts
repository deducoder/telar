import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness } from '../browser/harness';
import { captures, folders, takeCapture } from './captures';
import { approveCapture, compareCapture, orphanCaptures, removeOrphans } from './compare';

/** `npm run test:visual:update` approves what the pieces draw now, instead of comparing it. */
const approve = process.env.TELAR_APPROVE === '1';
const names = captures.map((capture) => capture.name);

afterAll(closeHarness);

describe('each piece, compared with its approved capture', () => {
	it.each(captures)('$name', async (capture) => {
		const taken = await takeCapture(capture);
		if (approve) approveCapture(capture.name, taken, folders.approved);
		else expect(compareCapture(capture.name, taken, folders)).toBeUndefined();
	});

	it('keeps no approved capture that nothing compares with', () => {
		if (approve) removeOrphans(names, folders.approved);
		expect(orphanCaptures(names, folders.approved)).toEqual([]);
	});
});
