// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
	vi.restoreAllMocks();
	vi.resetModules();
	delete (document as Document & { __telarHold?: boolean }).__telarHold;
});

describe('hold.js on a touch screen', () => {
	// Safari of an iPhone applies `:active`, the pressed state of every control, only under an element that listens to `touchstart`
	it('listens to touchstart on the whole document, passive so the page scrolls as before', async () => {
		const listen = vi.spyOn(document, 'addEventListener');
		await import('../hold.js');
		const touch = listen.mock.calls.filter(([type]) => type === 'touchstart');
		expect(touch).toHaveLength(1);
		expect(touch[0][2]).toMatchObject({ passive: true });
	});
});
