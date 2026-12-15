import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import CropFrame from '../CropFrame.svelte';

describe('CropFrame rendered on the server', () => {
	it('draws the frame empty, named, with its two buttons named and disabled until the image is drawn in the browser', () => {
		const file = new File(['<svg xmlns="http://www.w3.org/2000/svg" width="2" height="1"/>'], 'foto.svg', { type: 'image/svg+xml' });
		const body = render(CropFrame, { props: { file, label: 'Mueve la foto', zoomInLabel: 'Acercar', zoomOutLabel: 'Alejar' } }).body;
		expect(body).toMatch(/<div class="t-crop-view"[^>]*role="group"[^>]*aria-label="Mueve la foto"[^>]*tabindex="0"/);
		expect(body).not.toMatch(/src="/);
		const buttons = [...body.matchAll(/<button[^>]*>/g)].map((one) => one[0]);
		expect(buttons).toHaveLength(2);
		expect(buttons[0]).toMatch(/aria-label="Alejar"/);
		expect(buttons[1]).toMatch(/aria-label="Acercar"/);
		for (const one of buttons) expect(one).toMatch(/\sdisabled/);
	});
});
