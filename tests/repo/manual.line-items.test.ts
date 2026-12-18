import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { docs } from './playground/manual/docs/line-items';

const example = (id: string) => readFileSync(fileURLToPath(new URL(`./playground/manual/docs/line-items/${id}.svelte`, import.meta.url)), 'utf8');

describe('the Line items page of the manual shows the lines that ran out', () => {
	const section = docs.sections.find((one) => one.id === 'not-available');

	it('has a section after Edit with its example', () => {
		expect(section).toMatchObject({ level: 3, title: 'Not available' });
		const ids = docs.sections.map((one) => one.id);
		expect(ids.indexOf('not-available')).toBe(ids.indexOf('edit') + 1);
		expect(section!.blocks.some((block) => block.type === 'demo' && block.id === 'not-available' && block.piece === 'LineItems')).toBe(true);
	});

	it('puts the lines that ran out in their own section, under the lines that can be ordered', () => {
		const code = example('not-available');
		const sections = [...code.matchAll(/<div class="t-section">[\s\S]*?<h4>([^<]+)<\/h4>([\s\S]*?)(?=<div class="t-section">|$)/g)].map((found) => ({ title: found[1], body: found[2] }));
		expect(sections.map((one) => one.title)).toEqual(['Elementos', 'No disponible']);
		expect(sections[0].body).toMatch(/class="t-stepper t-stepper--small"/);
		expect(sections[0].body).not.toMatch(/is-off/);
		expect(sections[1].body).toMatch(/class="t-li t-li--edit is-off"/);
		expect(sections[1].body).toMatch(/class="t-stepper t-stepper--small"/);
		expect(sections[1].body.match(/<button[^>]*>/g)!.every((button) => / disabled/.test(button))).toBe(true);
		expect(sections[1].body).not.toMatch(/t-badge/);
	});

	it('says how a line that ran out looks', () => {
		const text = section!.blocks.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('\n');
		expect(text).toMatch(/en su propia sección, debajo/);
		expect(text).toMatch(/a la mitad, con su stepper y la cantidad que tenía/);
		expect(text).toMatch(/Se quita deslizando/);
		expect(text).toMatch(/Mide lo mismo que una línea con stepper/);
	});
});

describe('the Line items page of the manual shows each adjusted line as a card that slides to remove', () => {
	const text = (id: string) => docs.sections.find((one) => one.id === id)!.blocks.flatMap((block) => (block.type === 'text' || block.type === 'rules' ? (block.type === 'text' ? [block.text] : block.items) : [])).join('\n');

	it('draws the lines that are adjusted, and the ones that ran out, as cards that slide', () => {
		for (const id of ['edit', 'not-available']) {
			const code = example(id);
			expect(code, id).toMatch(/<div class="t-li-cards">/);
			expect(code, id).not.toMatch(/class="t-group"/);
			const lines = code.match(/<div class="t-li t-li--edit/g)!.length;
			expect(code.match(/<SwipeRemove removeName="Quitar Elemento [^"]+">/g)?.length, id).toBe(lines);
		}
		// To read, the lines stay in a group
		expect(example('read')).toMatch(/class="t-group"/);
	});

	it('has a section after Not available with a line slid aside to show its remove action, only its icon', () => {
		const ids = docs.sections.map((one) => one.id);
		expect(ids.indexOf('slide-to-remove')).toBe(ids.indexOf('not-available') + 1);
		const section = docs.sections.find((one) => one.id === 'slide-to-remove')!;
		expect(section).toMatchObject({ level: 3, title: 'Slide to remove' });
		expect(section.blocks.some((block) => block.type === 'demo' && block.id === 'slide-to-remove' && block.piece === 'SwipeRemove')).toBe(true);
		const code = example('slide-to-remove');
		expect(code).toMatch(/class="t-swipe-card" style="translate:-96px 0"/);
		expect(code).toMatch(/class="t-swipe-act"[^>]*aria-label="Quitar Elemento uno"/);
		expect(code).not.toMatch(/<span>Quitar<\/span>/);
		expect(code).toMatch(/class="t-swipe-act" style="clip-path:inset\(0 0 0 calc\(100% - 88px\) round var\(--radius-card\)\)"/);
	});

	it('says how a line slides and what each release does, and that a line to read stays in its group', () => {
		const slide = text('slide-to-remove');
		expect(slide).toMatch(/la tarjeta entera se recorre/);
		expect(slide).toMatch(/antes de la mitad de la acción regresa/);
		expect(slide).toMatch(/solo el ícono del bote, sin texto/);
		expect(slide).toMatch(/pasada esa mitad se queda abierta/);
		expect(slide).toMatch(/más allá de la mitad de la tarjeta se quita/);
		const rules = text('line-items-rules');
		expect(rules).toMatch(/Para leer, las líneas van en un grupo/);
		expect(rules).toMatch(/Para ajustar, cada línea es su propia tarjeta \(<code>t-li-cards<\/code>\), a 8 de la siguiente y sin línea entre ellas/);
		expect(rules).toMatch(/Una sola queda abierta a la vez/);
		expect(rules).toMatch(/un dedo que va hacia abajo desplaza la página/);
		expect(rules).not.toMatch(/Las líneas van en un grupo, separadas por una línea/);
	});
});

describe('the Line items page of the manual shows a line slid away that leaves its removed place', () => {
	const section = docs.sections.find((one) => one.id === 'slide-to-remove')!;
	const words = section.blocks.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('\n');
	const rules = docs.sections.find((one) => one.id === 'line-items-rules')!.blocks.flatMap((block) => (block.type === 'rules' ? block.items : [])).join('\n');

	it('shows lines that slide away and leave their place with Deshacer, one at a time', () => {
		expect(section.blocks.some((block) => block.type === 'demo' && block.id === 'removed-line' && block.piece === 'RemovedPlace')).toBe(true);
		const code = example('removed-line');
		expect(code).toMatch(/<SwipeRemove removeName="Quitar \{line\.name\}" onremove=/);
		expect(code).toMatch(/<RemovedPlace shape="line" swiped undoLabel="Deshacer" undoName="Deshacer quitar \{line\.name\}" removedLabel="Quitado"/);
		expect(code).toMatch(/onundo=/);
		expect(code).toMatch(/onclose=/);
	});

	it('says how a line leaves and becomes its place, and where Deshacer goes', () => {
		expect(words).toMatch(/la tarjeta termina de irse a la izquierda y la acción llena la línea, con el bote en medio/);
		expect(words).toMatch(/pierde su color y se queda su línea punteada/);
		expect(words).toMatch(/Deshacer va a la derecha, centrado en su alto, como en el lugar de una fila/);
		expect(words).toMatch(/cada texto se corta a los renglones que tenía en la línea/);
		expect(rules).toMatch(/Deslizar ya confirma: no pregunta, y la línea deja su lugar con Deshacer \(<code>RemovedPlace<\/code>\)/);
		expect(rules).not.toMatch(/ni deja lugar/);
	});
});
