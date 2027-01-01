import { describe, expect, it } from 'vitest';
import { docs } from './manual/docs/link';
import { said } from './written';

const plain = (markup: string) => markup.replace(/<[^>]+>/g, '');
const held = docs.sections.find((one) => one.id === 'when-it-is-held')!;
/** What the section says, as it is read. */
const text = plain(said(held.blocks).join('\n'));
/** Everything the page says, with the ideas of its rules. */
const whole = plain(JSON.stringify(docs));

describe('what the page of Link says of holding a link', () => {
	it('says when a link keeps its menu and how to change it', () => {
		expect(text).toContain('Al mantenerlo presionado');
		expect(text).toContain('data-hold="menu"');
		expect(text).toContain('data-hold="none"');
		expect(text).toContain('Si no lleva a otra dirección, es un botón');
		expect(text).toContain('Ningún enlace abre el menú del navegador');
		expect(text).toContain('tampoco una pieza con forma o un enlace de texto que sale de la app');
		expect(whole).not.toContain('Solo un enlace de texto que sale de la app lo conserva');
		expect(whole).not.toContain('Lo que se querría copiar, compartir o abrir aparte lo conserva');
	});

	it('says that what leaves the app opens it', () => {
		expect(text).toContain('lo que sale de la app abre el menú de Telar al mantenerlo con el dedo');
		expect(text).toContain('Abrir, Copiar enlace y Compartir');
		expect(whole).not.toContain('Lo que se tenga que copiar o compartir se ofrece con un botón');
	});
});
