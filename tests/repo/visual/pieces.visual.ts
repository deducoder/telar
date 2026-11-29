import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness } from '../browser/harness';
import { captures, folders, takeCapture } from './captures';
import { compareCapture, orphanCaptures } from './compare';

afterAll(closeHarness);

describe('each piece, compared with its approved capture', () => {
	it.each(captures)('$name', async (capture) => {
		expect(compareCapture(capture.name, await takeCapture(capture), folders)).toBeUndefined();
	});

	it('keeps no approved capture that nothing compares with', () => {
		expect(orphanCaptures(captures.map((capture) => capture.name), folders.approved)).toEqual([]);
	});
});
