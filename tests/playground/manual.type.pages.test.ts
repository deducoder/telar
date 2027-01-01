// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { all, drawn, links, textOf } from './server-drawn';
import { scales, sizeOf, tokens } from './manual/foundations/foundations';

/** The titles of the rules of each page, in order: each one stands over its whole explanation. */
const rules: Record<string, string[]> = {
	typography: ['Una serif por vista', 'La interfaz es la base', 'Un titular, un estilo', 'Sin antetítulos', 'Botones en Sans 400', 'Cambia el par, no la escala'],
	'type-scale': ['Interfaz por defecto', 'Solo estos nueve estilos', 'La página que se lee es aparte', 'Nada bajo 13 px', 'Líneas de 62']
};

describe('the rules of the typography pages (TELAR-279)', () => {
	it.each(Object.entries(rules))('%s gives every rule a short title and its whole explanation', (path, titles) => {
		const found = all(drawn(path), '.rules > li').map((node) => ({ title: node.querySelector('b')?.textContent?.trim(), text: node.querySelector('span')?.textContent?.trim() ?? '' }));
		expect(found.map((one) => one.title)).toEqual(titles);
		for (const one of found) expect(one.text.length, one.title).toBeGreaterThan(20);
	});
});

describe('the voices of Typography (TELAR-279)', () => {
	it('groups the cases of which voice by their voice, each with its reason', () => {
		const groups = all(drawn('typography'), '[data-voice]').map((node) => ({ voice: node.dataset.voice!, count: node.querySelector('[data-count]')!.textContent!.trim(), cases: all(node, 'li').map((item) => [item.querySelector('b')!.textContent!.trim(), item.querySelector('span')!.textContent!.trim()]) }));
		expect(groups.map((group) => [group.voice, group.count, group.cases.length])).toEqual([['Voz', '2', 2], ['Interfaz', '10', 10], ['Code', '1', 1]]);
		for (const group of groups) for (const [what, why] of group.cases) expect(Math.min(what.length, why.length), what).toBeGreaterThan(5);
		expect(groups[2].cases).toEqual([['Identificadores, contraseñas temporales, código', 'Hay que copiarlo letra por letra.']]);
		expect(groups[1].cases.map((one) => one[0])).toContain('Pastillas, segmentos, filtros');
	});

	it('leaves the lang attribute to Accessibility, which tells it, and links there', () => {
		const page = drawn('typography');
		expect(textOf(page)).not.toContain('Cada fragmento lleva su atributo');
		expect(links(page)).toContain('foundations/accessibility');
		expect(textOf(drawn('accessibility'))).toContain('Cada fragmento lleva su lang');
	});
});

describe('the styles of Type scale (TELAR-279)', () => {
	const styles = scales(tokens).flatMap((scale) => scale.styles);

	it('shows each style once on one card, with its sample, its name, its size and its use', () => {
		const page = drawn('type-scale');
		const cards = all(page, 'article[data-style]').map((node) => ({ name: node.dataset.style!, samples: node.querySelectorAll('.sample').length, code: node.querySelector('code')!.textContent!.trim(), size: node.querySelector('[data-size]')!.textContent!.trim(), use: node.querySelector('[data-use]')!.textContent!.trim() }));
		expect(cards.map((card) => card.name)).toEqual(styles.map((one) => one.name));
		for (const [index, one] of styles.entries()) {
			expect(cards[index]).toMatchObject({ samples: 1, code: one.name, size: sizeOf(one) });
			expect(cards[index].use.length, one.name).toBeGreaterThan(5);
		}
		const use = (name: string) => cards.find((card) => card.name === name)!.use;
		expect(use('figure')).toBe('Cifra destacada: precio, total, contador. Con tabular-nums.');
		expect(use('body')).toBe('Cuerpo de lectura.');
		const text = textOf(page);
		for (const style of styles.filter((one) => one.mobile)) expect(text).toContain(`(${style.mobile})`);
		expect(styles.filter((one) => one.desktop).map((one) => one.name)).toEqual(['screen-title']);
		expect(text).toContain('28/36 (32/40 en computadora)');
		expect(all(page, 'table')).toHaveLength(0);
	});

	it('says the nine styles of the interface, when each one goes, and that a page to read has its own scale', () => {
		const page = drawn('type-scale');
		const section = all(page, 'section').find((one) => one.querySelector('h2')?.textContent!.includes('Interface scale'))!;
		expect(section.querySelector(':scope > p')!.textContent).toBe('Nueve estilos para todo texto de un componente. La serif va solo en el título de la vista.');
		expect(all(section, 'article[data-style]').map((one) => [one.dataset.style, one.querySelector('[data-use]')!.textContent])).toEqual([
			['screen-title', 'Título de pantalla.'],
			['section-title', 'Título de lo que se abre: hoja, diálogo, panel lateral. También el de una pantalla vacía.'],
			['group-title', 'Título de sección y de grupo de opciones.'],
			['item-title', 'Título de tarjeta y de lo que se despliega.'],
			['group-name', 'Nombre de un grupo de un menú o de una lista. En gris.'],
			['text', 'Texto, campos y botones.'],
			['text-small', 'Etiqueta de un campo, texto bajo un título, avisos y pastillas.'],
			['caption', 'Ayuda, error, segunda línea de una fila, estados y barra de pestañas.'],
			['figure', 'Cifra destacada: precio, total, contador. Con tabular-nums.']
		]);
		const written = all(page, '.rules > li').map((node) => textOf(node).trim());
		expect(written[1]).toContain('una prueba falla y dice cuál');
		expect(written[2]).toContain('sus títulos van todos en serif');
	});

	it('tells each fact once: what Accessibility and Typography tell is linked, and the reading measure stays in its rule', () => {
		const page = drawn('type-scale');
		const text = textOf(page);
		for (const gone of ['puntos suspensivos', 'también pasan 4.5:1', 'Así un producto cambia el par']) expect(text).not.toContain(gone);
		expect(text.match(new RegExp(`máximo ${tokens.type.readingMeasure.characters} caracteres`, 'gi'))).toHaveLength(1);
		expect(links(page)).toEqual(['foundations/typography', 'foundations/accessibility', 'foundations/states']);
		for (const [path, told] of [
			['accessibility', ['nada se corta con puntos suspensivos salvo el toast', 'También etiquetas de 13 px']],
			['typography', ['nunca la escala']]
		] as const)
			for (const fact of told) expect(textOf(drawn(path))).toContain(fact);
	});
});
