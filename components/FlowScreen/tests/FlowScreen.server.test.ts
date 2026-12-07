// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createRawSnippet } from 'svelte';
import { render } from 'svelte/server';
import FlowScreen from '../FlowScreen.svelte';

const text = (value: string) => createRawSnippet(() => ({ render: () => `<span>${value}</span>` }));
const html = (props: Record<string, unknown> = {}) =>
	render(FlowScreen, { props: { children: text('contenido'), action: text('Continuar'), ...props } as never }).body;

describe('FlowScreen rendered on the server', () => {
	// The page opens with its head already in place, before any script runs
	it('draws the title and the subtitle of the product at the start of the content', () => {
		const body = html({ title: 'Entra a tu cuenta', subtitle: 'Sigue donde te quedaste.' });
		expect(body).toMatch(/<div class="t-flow-content"[^>]*>(<!--[^>]*-->)*<div class="t-flow-head"><h1>Entra a tu cuenta<\/h1>(<!--[^>]*-->)*<p>Sigue donde te quedaste\.<\/p>/);
	});

	it('draws only the title when there is no subtitle', () => {
		const body = html({ title: 'Entra a tu cuenta' });
		const head = body.match(/<div class="t-flow-head">([\s\S]*?)<\/div>/)![1];
		expect(head).toContain('<h1>Entra a tu cuenta</h1>');
		expect(head).not.toContain('<p');
	});

	it('draws no head without a title', () => {
		const body = html({ subtitle: 'Sin título no se dibuja.' });
		expect(body).not.toContain('t-flow-head');
		expect(body).not.toContain('<h1');
		expect(body).not.toContain('Sin título');
	});

	const notice = createRawSnippet(() => ({ render: () => '<div class="t-notice t-notice--info">Aviso del producto</div>' }));

	it('draws the notice of the product right under the title', () => {
		const body = html({ title: 'Entra a tu cuenta', notice });
		expect(body).toMatch(/<div class="t-flow-head"><h1>Entra a tu cuenta<\/h1>(<!--[^>]*-->)*<div class="t-flow-notice">(<!--[^>]*-->)*<div class="t-notice t-notice--info">Aviso del producto<\/div>/);
	});

	it('draws the notice under the subtitle when there are both', () => {
		const body = html({ title: 'Entra a tu cuenta', subtitle: 'Sigue donde te quedaste.', notice });
		expect(body).toMatch(/<h1>Entra a tu cuenta<\/h1>(<!--[^>]*-->)*<p>Sigue donde te quedaste\.<\/p>(<!--[^>]*-->)*<div class="t-flow-notice">(<!--[^>]*-->)*<div class="t-notice t-notice--info">Aviso del producto<\/div>/);
	});

	it('draws neither head nor notice without a title', () => {
		const body = html({ notice });
		expect(body).not.toContain('t-flow-head');
		expect(body).not.toContain('t-flow-notice');
		expect(body).not.toContain('Aviso del producto');
	});
});
