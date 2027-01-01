// @vitest-environment node
import { describe, expect, it } from 'vitest';
import type { Component } from 'svelte';
import { docs } from './manual/docs/buttons';
import Hierarchies from './manual/docs/buttons/hierarchies.svelte';
import Button from './pieces/Button.svelte';
import IconButton from './pieces/IconButton.svelte';
import { all, bodyOf } from './server-drawn';

const ORDER = ['primary', 'tonal', 'secondary', 'tertiary'];
const examples = import.meta.glob<Component>('./manual/docs/buttons/*.svelte', { eager: true, import: 'default' });

/** Each row of hierarchies inside a container: its name, what it says and the buttons it shows, by form, size and whether it is off. */
const rows = (within: Element, inside = '') =>
	all(within, `${inside} [data-hierarchy]`).map((row) => ({
		name: row.dataset.hierarchy!,
		says: row.querySelector('.t-help')?.textContent?.trim() ?? '',
		shows: [...row.querySelectorAll('button')].map((b) => [
			b.classList.contains('t-iconbtn') ? 'icon' : 'text',
			b.classList.contains('t-btn--small') ? 40 : b.classList.contains('t-iconbtn--large') ? 48 : b.classList.contains('t-iconbtn') ? 44 : 48,
			b.disabled ? 'off' : 'on'
		].join(' ')).sort()
	}));

describe('the four hierarchies of a button', () => {
	it('are in the manual in order, as text and as an icon in both sizes, on and off, each one saying when to use it', () => {
		expect(docs.sections.flatMap((one) => one.blocks)).toContainEqual(expect.objectContaining({ type: 'demo', id: 'hierarchies' }));
		const found = rows(bodyOf(Hierarchies));
		expect(found.map((row) => row.name)).toEqual(ORDER);
		for (const row of found) {
			expect(row.says.length, row.name).toBeGreaterThan(10);
			expect(row.shows, row.name).toEqual(['icon 44 off', 'icon 44 on', 'icon 48 on', 'text 40 on', 'text 48 off', 'text 48 on']);
		}
		for (const [file, Example] of Object.entries(examples)) expect(all(bodyOf(Example), '.t-iconbtn--solid'), `the deprecated solid one is not an example: ${file}`).toHaveLength(0);
	});

	for (const [piece, Gallery, form, sizes] of [['Button', Button, 'text', [48, 40]], ['IconButton', IconButton, 'icon', [44, 48]]] as const) {
		it(`are in the gallery of ${piece} in order, in both sizes, on and off`, () => {
			const found = rows(bodyOf(Gallery), '[data-state="Hierarchies"]');
			expect(found.map((row) => row.name)).toEqual(ORDER);
			for (const row of found) expect(row.shows, row.name).toEqual([`${form} ${sizes[0]} off`, `${form} ${sizes[0]} on`, `${form} ${sizes[1]} on`].sort());
		});
	}
});
