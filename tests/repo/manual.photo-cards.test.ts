import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { docs } from './playground/manual/docs/photo-cards';

const example = (id: string) => readFileSync(fileURLToPath(new URL(`./playground/manual/docs/photo-cards/${id}.svelte`, import.meta.url)), 'utf8');
const section = docs.sections.find((one) => one.id === 'position-dots');

describe('the Photo cards page of the manual shows the position dots', () => {
	it('has a section after the featured horizontal cards with the row on its first and on its last card', () => {
		expect(section).toBeDefined();
		const ids = docs.sections.map((one) => one.id);
		expect(ids.indexOf('position-dots')).toBe(ids.indexOf('featured-horizontal') + 1);
		const demos = section!.blocks.flatMap((block) => (block.type === 'demo' ? [block.id] : []));
		expect(demos).toEqual(['position-dots-first', 'position-dots-last']);
		for (const id of demos) {
			expect(example(id), id).toMatch(/<CardRow label="[^"]+" full>/);
			expect(example(id), id).toMatch(/<PageDots count=\{3\}/);
		}
	});

	it('says when the dots are used and how the current one looks', () => {
		const text = section!.blocks.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('\n');
		expect(text).toMatch(/Solo en una fila que se desliza de una en una a todo el ancho/);
		expect(text).toMatch(/la fila de destacados, donde asoma la siguiente, no los lleva/);
		expect(docs.rules.join('\n')).toMatch(/Nunca el punto actual del mismo tamaño, solo más oscuro: depende solo del color y casi no se nota el movimiento/);
	});
});

const demos = (id: string) => docs.sections.find((one) => one.id === id)!.blocks.flatMap((block) => (block.type === 'demo' ? [block.id] : []));
const tables = (id: string) => docs.sections.find((one) => one.id === id)!.blocks.flatMap((block) => (block.type === 'table' ? [block] : []));
const texts = (id: string) => docs.sections.find((one) => one.id === id)!.blocks.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('\n');

describe('the Photo cards page of the manual shows the five sizes of the selling cards', () => {
	it('goes from the grid to the large card, the horizontals, the dots and then when to use each, the screen, the price of the detail and the text limits', () => {
		expect(docs.sections.map((one) => one.id)).toEqual(['grid', 'featured-row', 'large-card', 'small-horizontal', 'featured-horizontal', 'position-dots', 'small-row', 'marks', 'shapes-and-families', 'in-a-screen', 'price-in-the-detail', 'text-limits']);
	});

	it('draws each size with its classes', () => {
		const draws: Record<string, RegExp[]> = {
			grid: [/class="t-cardgrid[ "]/, /t-card--sell/],
			'featured-row': [/<CardRow label="[^"]+">/, /t-card--feature/],
			'large-card': [/t-card--wide/, /class="t-card-plate"/],
			'small-horizontal': [/t-card--side t-card--side-sm/, /class="t-card-b"/],
			'featured-horizontal': [/<CardRow label="[^"]+" full>/, /t-card--side"/, /<PageDots count=/],
			'small-row': [/<CardRow label="[^"]+" small>/, /t-card--sell/, /t-img--empty"><span class="t-img-name" aria-hidden="true">/, /class="t-card-price"/]
		};
		for (const [id, patterns] of Object.entries(draws)) {
			expect(demos(id).length, id).toBeGreaterThan(0);
			for (const pattern of patterns) expect(demos(id).map(example).join('\n'), `${id} ${pattern}`).toMatch(pattern);
		}
	});

	it('gives every card an icon button as its action, never a button with text', () => {
		// The price of the detail is not a card: it is read under the photo of the detail
		for (const id of docs.sections.filter((one) => one.id !== 'small-row' && one.id !== 'price-in-the-detail').flatMap((one) => demos(one.id))) {
			const code = example(id);
			expect(code, id).toMatch(/class="t-iconbtn t-iconbtn--primary"/);
			expect(code, id).not.toMatch(/class="t-btn[ "]/);
		}
	});

	it('leaves the small cards of a row with no action: they take to their item', () => {
		const code = demos('small-row').map(example).join('\n');
		expect(code).not.toMatch(/<button/);
		expect(code).toMatch(/<a class="t-card-ph" href=/);
	});

	it('says when to use each shape and each family, and the order of the screen', () => {
		const [shapes, families] = tables('shapes-and-families');
		expect(shapes.rows.map((row) => row[0])).toEqual(['Vertical', 'Horizontal', 'Sin foto']);
		expect(shapes.rows[2][1]).toMatch(/guarda su lugar \(t-img--empty\), del tamaño, el radio y el fondo de la foto, con su nombre en la letra de texto \(t-img-name, o name de LazyImage\).*ningún elemento tiene foto usa filas \(t-row\)/);
		expect(shapes.rows[2][1]).not.toMatch(/ícono de imagen/);
		expect(families.rows.map((row) => row[0])).toEqual(['Base', 'Destacadas', 'Grande']);
		expect(families.rows.map((row) => row[2])).toEqual(['Sin límite', 'De 2 a 6, en su propia sección antes de la base', 'Una por pantalla']);
		expect(texts('in-a-screen')).toMatch(/grande, destacadas y base\. Cada nivel es opcional\. Una sección usa una sola forma y un solo tamaño/);
	});

	it('says that the name or the photo can link to its item without looking like a link', () => {
		expect(docs.rules.join(' ')).toMatch(/El nombre o la foto pueden ser el enlace a su elemento.*sin el color ni el subrayado de un enlace.*La acción agrega sin abrir el elemento/);
	});

	it('says how many characters fit in each size', () => {
		const [limits] = tables('text-limits');
		expect(limits.rows.map((row) => row[0])).toEqual(['Cuadrícula', 'Destacada', 'Grande', 'Horizontal chica', 'Horizontal destacada']);
		expect(texts('text-limits')).toMatch(/el nombre hasta 30 caracteres para leerse entero y 40 como máximo; la descripción hasta 28 y 75 como máximo/);
	});

	it('keeps the rules of the issue', () => {
		for (const rule of [
			'Nunca una horizontal chica de 120 con foto de 104: casi no se distingue de la destacada.',
			'Nunca una horizontal chica con el nombre en dos líneas: deja más aire abajo que arriba.',
			'Nunca una horizontal chica sin descripción: la descripción cabe en su tamaño.',
			'Nunca una horizontal destacada angostada para que asome la siguiente: de la descripción solo se ve la primera palabra.',
			'Nunca la acción con texto en la destacada o en la grande: se amontona y agrupa la descripción en un bloque.',
			'Nunca una descripción que pasa por encima de la acción: deja un espacio negativo extraño junto al botón.'
		])
			expect(docs.rules).toContain(rule);
	});
});

describe('the Photo cards page of the manual shows the one mark over the photo', () => {
	it('draws the five marks: before it starts, running, near the end, ended and with a discount', () => {
		expect(demos('marks')).toEqual(['marks']);
		const code = example('marks');
		expect(code).toMatch(/<Badge status="scheduled" label="[^"]*\d{1,2}:\d{2}"/);
		expect(code.match(/<TimeLeft /g)?.length).toBe(3);
		expect(code).toMatch(/minutes=\{0\}/);
		expect(code).toMatch(/<Badge tone="accent" label="[^"]+"/);
		expect(code.match(/class="t-card-tag"/g)?.length).toBe(5);
		expect(code.match(/t-card-price is-off/g)?.length).toBe(2);
		expect(code.match(/class="t-iconbtn t-iconbtn--primary"/g)?.length).toBe(3);
	});

	it('says what is marked and what is not', () => {
		const text = texts('marks');
		expect(text).toMatch(/el tiempo que le queda y su descuento/);
		expect(text).toMatch(/destacados, favoritos, temporada, nuevos/);
		for (const rule of [
			'Una marca por tarjeta como máximo.',
			'Nunca el descuento en lugar del tiempo cuando hay los dos: nada avisaría que se acaba.',
			'Nunca una pieza nueva ni colores fuera de los tokens para las marcas; nunca el descuento en verde, que ya dice «Hecho», ni el tiempo en añil, que se confunde con la acción.'
		])
			expect(docs.rules).toContain(rule);
	});

	it('never marks the time in the accent in any example', () => {
		for (const id of docs.sections.flatMap((one) => demos(one.id))) expect(example(id), id).not.toMatch(/t-badge--accent">Hasta/);
	});
});

describe('the Photo cards page of the manual shows the price of a detail', () => {
	const price = docs.sections.find((one) => one.id === 'price-in-the-detail');

	it('has a section after In a screen with the price alone and with its discount', () => {
		expect(price).toMatchObject({ level: 2, title: 'Price in the detail' });
		const ids = docs.sections.map((one) => one.id);
		expect(ids.indexOf('price-in-the-detail')).toBe(ids.indexOf('in-a-screen') + 1);
		expect(demos('price-in-the-detail')).toEqual(['detail-price']);
		expect(example('detail-price')).toMatch(/<p class="t-detail-price"><b>[^<]+<\/b><\/p>/);
		expect(example('detail-price')).toMatch(/<p class="t-detail-price"><b>[^<]+<\/b><s>[^<]+<\/s><span class="t-badge t-badge--accent">[^<]+<\/span><\/p>/);
	});

	it('says how the price reads with and without its discount', () => {
		const text = price!.blocks.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('\n');
		expect(text).toMatch(/Sin descuento va solo/);
		expect(text).toMatch(/el precio anterior tachado/);
		expect(text).toMatch(/la etiqueta baja/);
	});
});
