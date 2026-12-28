// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import Own from './Own.test.svelte';

describe('HeadPill rendered on the server', () => {
	const body = render(Own).body.replace(/<!--[^>]*-->/g, '');

	it('draws the buttons of the product together in the pill, a group with the name it is given', () => {
		expect(body).toMatch(/^<div class="t-headpill" role="group" aria-label="Acciones de la página"><a /);
		expect(body.match(/class="t-iconbtn t-iconbtn--plain"/g)).toHaveLength(3);
	});

	// Without script the link is all there is: it leads to its page by its address
	it('draws the button that leads to another page as a link, which works without JavaScript', () => {
		expect(body).toMatch(/<a class="t-iconbtn t-iconbtn--plain" href="\/codigo" aria-label="Leer código"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="[^"]+"><\/path><\/svg><\/a>/);
	});

	it('draws the one that acts here as a button', () => {
		expect(body).toMatch(/<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Filtrar" aria-haspopup="dialog"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="[^"]+"><\/path><\/svg><\/button>/);
	});
});
