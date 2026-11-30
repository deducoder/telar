import { describe, expect, it } from 'vitest';
import { TOLERANCE, visibleIndex } from '../on-this-page';

describe('visibleIndex', () => {
	it('is the first section while none has reached the top', () => {
		expect(visibleIndex([300, 900, 1500], false)).toBe(0);
	});

	it('is the last section that has reached the top', () => {
		expect(visibleIndex([-1200, -300, 400, 1100], false)).toBe(1);
	});

	it('takes a section that sits exactly where a jump leaves it, even when the browser rounds it by a pixel or two', () => {
		expect(visibleIndex([-900, 0, 700], false)).toBe(1);
		expect(visibleIndex([-900, TOLERANCE, 700], false)).toBe(1);
		expect(visibleIndex([-900, TOLERANCE + 1, 700], false)).toBe(0);
	});

	it('is the last section at the end of the page, though it never reached the top', () => {
		expect(visibleIndex([-1200, -300, 400], true)).toBe(2);
	});

	it('is the first section of a page with nothing to scroll', () => {
		expect(visibleIndex([0, 120, 480], false)).toBe(0);
	});
});
