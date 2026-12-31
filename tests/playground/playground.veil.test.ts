// @vitest-environment jsdom
import { flushSync, mount, unmount } from 'svelte';
import { expect, it } from 'vitest';
import Card from './pieces/Card.svelte';

it('shows the rule of the veil in the gallery with every control inside a card', () => {
	const mounted = mount(Card, { target: document.body });
	flushSync();
	const inside = [...document.querySelectorAll('.t-card[data-veil] *')].map((one) => [...one.classList]);
	for (const control of ['t-input', 't-pill', 't-seg', 't-stepper', 't-days', 't-badge', 't-iconbtn', 't-meters']) expect(inside.some((names) => names.includes(control)), control).toBe(true);
	unmount(mounted);
});
