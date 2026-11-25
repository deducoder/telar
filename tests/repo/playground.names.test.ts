import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const repo = fileURLToPath(new URL('../../', import.meta.url));
const piecesDir = join(repo, 'tests/repo/playground/pieces');
const scenariosDir = join(repo, 'tests/repo/browser/scenarios');
const read = (path: string) => readFileSync(path, 'utf8');

const tokens = JSON.parse(read(join(repo, 'tokens/tokens.json')));
const fold = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
// The proper names of the accents and of the type pairs are not translated, and neither are the brands of the icons
const proper = new Set<string>([
	...tokens.color.accents.map((accent: { name: string }) => fold(accent.name)),
	...tokens.type.pairs.map((pair: { name: string }) => fold(pair.name)),
	'whatsapp',
	'instagram',
	'facebook'
]);

// What a Spanish name carries: accents or ñ, or words of Spanish that no English name has
const spanish = new Set(
	`abierta abierto actual apagada apagado ayuda barra bloque bloqueada boton cerrado chico colores completo con de del deshabilitada deshabilitado dentro
	dias el en encendido enfocado entre espanol foco fila filas grande icono iguales juntos la las linea lineas lleno los lunes marcada marcado mediano mitad
	mosaicos muchas pocas minimo maximo normal ocupada ocupado para pequeno plegada por presionada presionado que renglon renglones reposo sin sobre solo
	sueltos tamano texto titulo todos un una varios vacia vacio viernes y`
		.split(/\s+/)
		.filter(Boolean)
);
// "Normal" is a word of both languages: the names say Default, as the canvas does (05 Interaction states)
const notEnglish = (name: string): string | undefined => {
	const stripped = name.replace(/[:,]/g, ' ');
	if (/[^\x20-\x7e]/.test(stripped)) return 'it has a character that English does not use';
	for (const word of fold(stripped).split(/\s+/)) {
		if (proper.has(word)) continue;
		if (spanish.has(word)) return `"${word}" is Spanish`;
	}
	return undefined;
};

const strings = (block: string) => [...block.matchAll(/'([^']+)'/g)].map((match) => match[1]);

const pieces = readdirSync(piecesDir)
	.filter((file) => file.endsWith('.svelte'))
	.map((file) => {
		const source = read(join(piecesDir, file));
		const block = source.match(/export const piece = \{([\s\S]*?)\n\t\};/)![1];
		const states = strings(block.match(/states: \[([\s\S]*?)\]/)![1]);
		const checks = [...(block.match(/checks: \{([\s\S]*?)\n\t\t\}/)?.[1] ?? '').matchAll(/^\t\t\t'([^']+)':/gm)].map((match) => match[1]);
		const opens = [...(block.match(/opens: \{([\s\S]*?)\n\t\t\}/)?.[1] ?? '').matchAll(/^\t\t\t'([^']+)':/gm)].map((match) => match[1]);
		const used = [...source.matchAll(/<State name="([^"]+)"/g)].map((match) => match[1]);
		return { name: file.replace('.svelte', ''), title: block.match(/title: '([^']+)'/)![1], board: block.match(/board: '([^']+)'/)![1], states, checks, opens, used };
	});

const scenarios = readdirSync(scenariosDir)
	.filter((file) => file.endsWith('.svelte'))
	.map((file) => ({ name: file.replace('.svelte', ''), title: read(join(scenariosDir, file)).match(/export const device = \{[\s\S]*?title: '([^']+)'/)?.[1] }));

describe('the names of the playground are technical names in English, as in the canvas of Telar', () => {
	it('knows the proper names it does not translate from the tokens', () => {
		expect([...proper]).toEqual(expect.arrayContaining(['anil', 'teja', 'encino', 'sobria']));
	});

	it('catches a name in Spanish (the rule itself)', () => {
		for (const name of ['Primary con hover', 'Pequeño', 'Con ícono', 'Vacía', 'Varios juntos', 'Primary apagado', 'Lunes a viernes']) expect(notEnglish(name), name).toBeDefined();
		for (const name of ['Primary hover', 'Small', 'With icon', 'Empty', 'Several together', 'Anil', 'Brand: WhatsApp']) expect(notEnglish(name), name).toBeUndefined();
	});

	it('names every piece and every board in English', () => {
		for (const piece of pieces) {
			expect(notEnglish(piece.title), `${piece.name}: title "${piece.title}"`).toBeUndefined();
			expect(notEnglish(piece.board), `${piece.name}: board "${piece.board}"`).toBeUndefined();
		}
	});

	it('names every state in English, in the list, in its check, in what opens it and in the page', () => {
		for (const piece of pieces) {
			for (const state of [...piece.states, ...piece.checks, ...piece.opens, ...piece.used]) expect(notEnglish(state), `${piece.name}: state "${state}"`).toBeUndefined();
			expect(piece.used, `${piece.name}: the page draws the states it declares`).toEqual(piece.states);
		}
	});

	it('names every scenario for the iPhone in English', () => {
		const device = scenarios.filter((scenario) => scenario.title);
		expect(device.length).toBeGreaterThan(0);
		for (const scenario of device) {
			expect(notEnglish(scenario.name), `scenario ${scenario.name}`).toBeUndefined();
			expect(notEnglish(scenario.title!), `scenario ${scenario.name}: title "${scenario.title}"`).toBeUndefined();
		}
	});
});

// Words of the content of a product (food, orders, a shop, shipping): the sample content of a design system is neutral, as in the canvas ("Elemento", "Detalle breve").
// A list of what has been found is a net, not a proof: a new word of a product goes here when it shows up.
const PRODUCT_WORDS = `pedido pedidos tienda tiendas envio envios producto productos carrito cafe bebida bebidas platillo platillos postre postres taza tazas jarra jarras
	ceramica cliente clientes catalogo existencia existencias domicilio chilaquiles tamal tamales enchiladas atole flan elote jamaica tacos antojitos sopas ensaladas
	entradas queso chocolate salsa piloncillo canela entrega entregas entregado entregada oaxaca oaxaqueno artesanal comida mesa llevar compra compras venta ventas vender
	lealtad pagado platos cocina restaurante pizza hamburguesa`
	.split(/\s+/)
	.filter(Boolean);

const productWords = (text: string) => fold(text).match(/[a-z]+/g)?.filter((word) => PRODUCT_WORDS.includes(word)) ?? [];

describe('the sample content of the pieces and the scenarios is neutral, as in the canvas of Telar', () => {
	it('catches the content of a product (the rule itself)', () => {
		for (const text of ['Café de olla', 'Mis pedidos', 'Envío gratis', 'Agregar producto', 'Taza de barro', 'Tu tienda']) expect(productWords(text), text).not.toEqual([]);
		for (const text of ['Elemento uno', 'Detalle breve', 'Solicitud 7F3K', 'Guardar cambios', 'Agregar elemento', 'Total $180', 'Hecho con Telar']) expect(productWords(text), text).toEqual([]);
	});

	it('has no food, orders, shop, shipping or product in any piece of the playground or in its scenarios', () => {
		const files = [
			...readdirSync(piecesDir).map((file) => join(piecesDir, file)),
			...readdirSync(scenariosDir).filter((file) => file.endsWith('.svelte')).map((file) => join(scenariosDir, file))
		];
		expect(files.length).toBeGreaterThan(60);
		for (const file of files) expect(productWords(read(file)), file.replace(repo, '')).toEqual([]);
	});
});
