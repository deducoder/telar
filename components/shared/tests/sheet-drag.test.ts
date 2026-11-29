import { describe, expect, it } from 'vitest';
import { release } from '../sheet-drag';

describe('release', () => {
	it('closes past a third of the height', () => {
		expect(release(101, 300, 1000)).toBe('close');
		expect(release(100, 300, 1000)).toBe('stay');
	});

	it('closes when released faster than 0.5 px/ms', () => {
		expect(release(40, 300, 70)).toBe('close');
		expect(release(40, 300, 80)).toBe('stay');
	});

	it('expands past 80 upward', () => {
		expect(release(-81, 300, 1000)).toBe('expand');
		expect(release(-80, 300, 1000)).toBe('stay');
	});

	it('does not count an instant move as speed of zero time', () => {
		expect(release(0, 300, 0)).toBe('stay');
	});
});
