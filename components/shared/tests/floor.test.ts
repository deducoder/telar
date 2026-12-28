import { describe, expect, it } from 'vitest';
import { otherRoom } from '../floor';

describe('the room of a panel that keeps its side', () => {
	const phone = { width: 390, height: 664, bars: 82 };

	it('is the same one while a phone hides the bars of its browser and brings them back', () => {
		expect(otherRoom(phone, { ...phone, height: 746 })).toBe(false);
		expect(otherRoom({ ...phone, height: 746 }, phone)).toBe(false);
	});

	it('is another one with a keyboard, a phone that turns, or any other size of a window without those bars', () => {
		expect(otherRoom(phone, { ...phone, height: 380 })).toBe(true);
		expect(otherRoom(phone, { ...phone, width: 844 })).toBe(true);
		const desktop = { width: 1280, height: 800, bars: 0 };
		expect(otherRoom(desktop, { ...desktop, height: 780 })).toBe(true);
		expect(otherRoom(desktop, desktop)).toBe(false);
	});
});
