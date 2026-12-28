// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { focusable } from '../focusable';

describe('what a person reaches with the keyboard inside a layer', () => {
	it('is each control and each stop, in their order', () => {
		document.body.innerHTML = '<div id="in"><a href="/a" id="a"></a><button id="b"></button><input id="c" /><div tabindex="0" id="d"></div><select id="e"></select><button disabled></button></div>';
		expect(focusable(document.querySelector('#in')!).map((one) => one.id)).toEqual(['a', 'b', 'c', 'd', 'e']);
	});

	it('leaves out what is taken from the keyboard, inert or hidden from a screen reader, and what is inside of those', () => {
		document.body.innerHTML =
			'<div id="in"><button id="a"></button><button tabindex="-1"></button><input tabindex="-1" aria-hidden="true" /><button inert></button><div inert><button></button></div><div aria-hidden="true"><a href="/b"></a></div><div aria-hidden="false"><button id="b"></button></div></div>';
		expect(focusable(document.querySelector('#in')!).map((one) => one.id)).toEqual(['a', 'b']);
	});

	it('leaves out a field with no box and what its group turns off', () => {
		document.body.innerHTML = '<div id="in"><input type="hidden" /><button id="a"></button><fieldset disabled><input /><button></button></fieldset><input type="hidden" /></div>';
		expect(focusable(document.querySelector('#in')!).map((one) => one.id)).toEqual(['a']);
	});

	it('leaves out the button a select draws itself with', () => {
		document.body.innerHTML = '<div id="in"><button id="a"></button></div>';
		const pick = document.querySelector('#in')!.appendChild(document.createElement('select'));
		pick.id = 'b';
		pick.appendChild(document.createElement('button'));
		expect(focusable(document.querySelector('#in')!).map((one) => one.id)).toEqual(['a', 'b']);
	});

	it('is told from the layer inwards: one that is inert for now has the same', () => {
		document.body.innerHTML = '<div inert><div id="in" inert><button id="a"></button></div></div>';
		expect(focusable(document.querySelector('#in')!).map((one) => one.id)).toEqual(['a']);
	});
});
