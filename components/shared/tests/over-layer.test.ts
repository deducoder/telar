// @vitest-environment jsdom
import { expect, it, vi } from 'vitest';
import { escapeCloses, opens, opensOwn } from '../over-layer';

it('leaves Escape to the browser while the list of a select is open, also in a piece that opened after the select was there', () => {
	document.body.innerHTML = '<div id="layer"><div id="piece"><select></select></div></div>';
	const [layer, piece, select] = ['#layer', '#piece', 'select'].map((one) => document.querySelector(one)!);
	// jsdom draws no list of its own
	let listed = true;
	select.matches = (selector: string) => selector === ':open' && listed;
	const close = vi.fn();
	const gone = [opensOwn(select), opens({ piece, close, pressed: true })];
	const escape = () => {
		const event = new KeyboardEvent('keydown', { key: 'Escape', cancelable: true });
		expect(escapeCloses(layer, event)).toBe(true);
		return event.defaultPrevented;
	};
	expect(escape()).toBe(false);
	expect(close).not.toHaveBeenCalled();
	listed = false;
	expect(escape()).toBe(true);
	expect(close).toHaveBeenCalledTimes(1);
	gone.forEach((one) => one());
});
