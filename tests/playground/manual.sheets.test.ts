import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renamedSections } from './manual/routes';
import { describe, expect, it } from 'vitest';
import { examplesOf } from './drawn';
import { docs } from './manual/docs/sheets';
import { rule, said as saidIn } from './written';

const dir = fileURLToPath(new URL('./manual/docs/sheets/', import.meta.url));
const examples = readdirSync(dir).map((file) => ({ id: file.replace('.svelte', ''), code: readFileSync(join(dir, file), 'utf8') }));
const blocks = docs.sections.flatMap((section) => section.blocks);
const rules = blocks.flatMap((block) => (block.type === 'rules' ? block.items.map(rule) : []));
const rows = blocks.flatMap((block) => (block.type === 'table' ? block.rows : []));
/** Everything the page says: its paragraphs, its rules and its rows, one by one. */
const said = saidIn(blocks);
/** The heads of the sheets an example draws by hand. */
const heads = (code: string) => (/class="t-sheet[ "]/.test(code) ? [...code.matchAll(/<div class="t-sheet-head">([\s\S]*?)\n\t<\/div>/g)].map((one) => one[1]) : []);

describe('the Sheets page of the manual documents the sheet as it behaves', () => {
	it('lets the product decide with zones what goes in the head and the foot, and gives no check to the head that Telar draws', () => {
		expect(rules.join('\n')).toMatch(/Con <code>header<\/code> y <code>footer<\/code>, el producto decide qué acciones lleva la hoja y dónde van/);
		for (const one of said) expect(one).not.toMatch(/nunca quedan fijas|La acción que termina la hoja es el check de su cabecera/);
		expect(rules.filter((one) => /el check/.test(one))).toEqual([]);
	});

	it('names the button at the right of the heads its examples draw by hand, and has no action that ends a sheet as a block button by hand', () => {
		for (const one of said) expect(one).not.toMatch(/abajo, fija|al fondo|fija abajo|botón abajo|botones abajo|acción principal flota/i);
		for (const { id, code } of examples) {
			expect(code, id).not.toMatch(/t-btn--primary t-btn--block/);
			for (const head of heads(code)) expect(head, id).toMatch(/class="t-iconbtn t-iconbtn--primary" aria-label="(Guardar|Listo)"/);
		}
		expect(examples.flatMap((one) => heads(one.code)).length).toBeGreaterThanOrEqual(3);
	});

	it('says the head of a sheet never has a menu, and the rest is in the menu of the row', () => {
		expect(said.join('\n')).toMatch(/La cabecera de una hoja no lleva menú/);
		expect(said.join('\n')).toMatch(/las demás acciones del elemento están en el menú de su fila/);
		for (const one of said) expect(one).not.toMatch(/menú de la esquina|a la derecha, menú|se usa el menú/i);
		for (const { id, code } of examples) for (const head of heads(code)) expect(head, id).not.toMatch(/aria-label="Opciones/);
	});

	it('says deleting is in the menu of the row and at the end of its edit sheet, and both confirm with the same dialog', () => {
		expect(rules.join('\n')).toMatch(/Eliminar está en el menú de la fila y, si el elemento tiene hoja de edición, también al final de ella\. En los dos lugares se confirma con el mismo diálogo/);
		for (const one of said) expect(one).not.toMatch(/Eliminar se elige en el menú de la fila/);
	});

	it('deletes from the end of the content with a Button and a Dialog, says why when it cannot, and no longer with SheetDelete', () => {
		const text = saidIn(docs.sections.find((one) => one.id === 'delete-from-a-sheet')!.blocks).join('\n');
		for (const name of ['Button', 'Dialog', 'disabledReason', 'formaction']) expect(text).toContain(`<code>${name}</code>`);
		expect(text).toMatch(/se desplaza con él/);
		const code = (id: string) => examples.find((one) => one.id === id)!.code;
		for (const id of ['delete', 'delete-disabled']) expect(code(id), id).toMatch(/<Button [\s\S]*<\/(div|form)>\s*\{#snippet footer/);
		expect(code('delete')).toMatch(/<\/Sheet>\s*<Dialog bind:open=\{asking\} role="alertdialog"[\s\S]*variant="destructive"/);
		expect(code('delete-disabled')).toMatch(/disabled disabledReason="/);
		for (const one of [...said, ...examples.map(({ code }) => code)]) expect(one).not.toMatch(/SheetDelete|t-sheet-delete/);
	});

	it('names the states of a sheet without a number, one level under Sheet states, and leads there from the address each one had', () => {
		const from = docs.sections.findIndex(({ id }) => id === 'sheet-states');
		const states = docs.sections.slice(from + 1, from + 4);
		expect(states.map(({ id, level, title }) => [id, level, title])).toEqual([['medium', 3, 'Medium'], ['expanded', 3, 'Expanded'], ['section', 3, 'Section']]);
		expect(docs.sections[from].level).toBe(2);
		// What comes after them is of the whole sheet, not one more state
		expect(docs.sections.slice(from + 4).map(({ level, title }) => [level, title])).toEqual([[2, 'Delete from a sheet'], [2, 'Movement'], [2, 'Sheet rules']]);
		const moved = renamedSections['components/sheets'];
		for (const [old, now] of [['1-medium', 'medium'], ['2-expanded', 'expanded'], ['3-section', 'section']]) {
			expect([moved[`#${old}`], moved[`#demo-${old}`]]).toEqual([`#${now}`, `#demo-${now}`]);
		}
	});

	it('says in the states of a sheet that scrolling its content does not expand it, and when its height changes', () => {
		const states = docs.sections.filter((section) => ['medium', 'expanded'].includes(section.id)).flatMap((section) => section.blocks);
		const text = saidIn(states).join('\n');
		expect(text).toMatch(/Desplazar el contenido no la extiende/);
		expect(text).toMatch(/jalar hacia arriba el indicador o la cabecera/);
		expect(text).toMatch(/Tocar un campo que abre el teclado también la extiende/);
		expect(text).toMatch(/Al salir del campo recupera la altura que tenía, salvo que la persona la haya cambiado/);
		for (const one of said) expect(one).not.toMatch(/desplazar el cuerpo hacia arriba/i);
	});

	it('says that pulling a sheet down hides it from any section, and that the arrow, the veil and Escape go back one step', () => {
		const text = rules.join('\n');
		expect(text).toMatch(/La flecha \(o la X\) y Escape: en la hoja cierran, en una sección regresan un paso/);
		expect(text).toMatch(/Tocar el velo cierra la hoja completa desde cualquier sección, como jalarla hacia abajo\. Si ella o una sección tienen cambios sin guardar, el producto pregunta antes \(<code>beforeclose<\/code>\). Mientras guarda, la hoja no cierra/);
		expect(text).not.toMatch(/el velo y Escape: en la hoja cierran, en una sección regresan/);
		expect(text).toMatch(/Jalar la hoja hacia abajo a media altura la cierra desde cualquier sección: el gesto oculta, no regresa\. Si ella o una sección tienen cambios sin guardar, el producto pregunta antes \(<code>beforeclose<\/code>\)/);
		expect(text).toMatch(/A altura completa, jalarla hacia abajo la baja a media altura/);
		for (const one of said) expect(one).not.toMatch(/también regresa un paso en vez de cerrar/);
	});

	it('says where choosing keep editing takes the person: where the focus was', () => {
		const text = rules.join('\n');
		expect(text).toMatch(/Con <code>beforeclose<\/code>, al cerrar el <code>Dialog<\/code> el foco regresa a donde estaba/);
	});

	it('says the sheet is of the phone, with Dialog in its place on a tablet and a computer, and that no width changes how it is drawn', () => {
		expect(said[1]).toMatch(/^La hoja es del teléfono: en tableta y computadora la tarea va en un <code>Dialog<\/code>/);
		expect(said.filter((one) => /centrad[ao]|v0\.16\.0/.test(one))).toEqual([]);
		expect(rules.join('\n')).toMatch(/En tableta y en computadora la misma tarea va en un <code>Dialog<\/code>, y el producto elige cuál abre: <code>Sheet<\/code> no cambia con el ancho de la ventana/);
	});

	it('says a sheet of only switches has no button to save', () => {
		expect(rules.join('\n')).toMatch(/Una hoja que solo tiene switches no lleva botón de guardar: cada switch aplica al tocarlo y la hoja se cierra con la X/);
	});
	it('says how to disable the button that saves while there is nothing to save, with its rule and an example of the real sheet', () => {
		expect(said.join('\n')).toMatch(/Mientras no hay nada que guardar, el botón está deshabilitado: ni al tocarlo ni con Enter se envía nada/);
		expect(rules.join('\n')).toMatch(/Mientras no hay nada que guardar, el botón que guarda está deshabilitado/);
		expect(blocks.some((block) => block.type === 'demo' && block.id === 'nothing-to-save')).toBe(true);
		const code = examples.find((one) => one.id === 'nothing-to-save')?.code ?? '';
		expect(code).toMatch(/components\/Sheet\/Sheet\.svelte/);
		expect(code).toMatch(/form="nothing-to-save" disabled=\{/);
	});
	it('says how to put one action in the head of a sheet with nothing to save, with its rule and an example of the real sheet', () => {
		expect(said.join('\n')).toMatch(/En su cabecera puede ir una acción sobre lo que muestra/);
		expect(rules.join('\n')).toMatch(/Una hoja de consulta puede llevar en su cabecera una sola acción sobre lo que muestra/);
		expect(blocks.some((block) => block.type === 'demo' && block.id === 'head-action')).toBe(true);
		const code = examples.find((one) => one.id === 'head-action')?.code ?? '';
		expect(code).toMatch(/components\/Sheet\/Sheet\.svelte/);
		expect(code).toMatch(/\{#snippet header\(\)\}[\s\S]*aria-label="Compartir"[\s\S]*aria-label="Cerrar"[\s\S]*\{\/snippet\}/);
		expect(code).not.toMatch(/footer|navigator\./);
	});

	it('shows a sheet that saves a photo, saving and rejected by the server, and says how it sends without JavaScript', () => {
		const sheet = docs.sections.find((section) => section.id === 'task')!.blocks;
		const ids = sheet.flatMap(examplesOf);
		expect(ids).toEqual(expect.arrayContaining(['save-photo', 'save-photo-busy', 'save-photo-rejected']));
		const text = saidIn(sheet).join('\n');
		expect(text).toMatch(/formulario nativo completo/);
		expect(text).toMatch(/en un solo envío, también sin JavaScript/);
		expect(text).toMatch(/mejora ese mismo envío con <code>onsubmit<\/code>/);
		expect(text).toMatch(/la hoja se queda abierta, el error va bajo su campo y el producto regresa el foco a él\. El botón responde otra vez/);
		const code = (id: string) => examples.find((one) => one.id === id)!.code;
		for (const id of ['save-photo', 'save-photo-busy', 'save-photo-rejected']) {
			expect(code(id), id).toMatch(/action="[^"]+" method="post" enctype="multipart\/form-data"/);
			expect(code(id), id).toMatch(/<FileUpload[^>]*name="foto"/);
		}
		expect(code('save-photo')).toMatch(/new FormData\(event\.currentTarget/);
		expect(code('save-photo-busy')).toMatch(/\sbusy\s/);
		expect(code('save-photo-rejected')).toMatch(/aria-invalid="true"\]'\)\?\.focus/);
		expect(code('save-photo-rejected')).toMatch(/error=\{error/);
	});

	it('builds a task, a list of actions and a detail with the three zones, and no example with a prop that v0.16.0 removed', () => {
		const zoned = ['sheet-task', 'sheet-actions', 'nothing-to-save', 'head-action', 'save-photo', 'save-photo-busy', 'save-photo-rejected'];
		const written = examples.filter(({ id }) => zoned.includes(id));
		expect(written.map(({ id }) => id).sort()).toEqual([...zoned].sort());
		for (const { id, code } of examples) expect(code, id).not.toMatch(/doneLabel|doneDisabled|headAction|\sdirty|discard|subtitle=/);
	});

	it('says that the page behind an open layer stays still and is where it was once it closes', () => {
		expect(rules.join('\n')).toMatch(/Mientras hay una capa abierta, la página de atrás queda quieta/);
		expect(rules.join('\n')).toMatch(/Al cerrar la última capa, la página queda donde estaba/);
	});

	it('says a sheet has two heights chosen by its content, a section keeps the height of its sheet, and no longer that it opens to its content', () => {
		const text = said.join('\n');
		expect(text).not.toMatch(/altura de su contenido/);
		expect(text).toMatch(/Una hoja tiene dos alturas: dos tercios de la pantalla y completa/);
		expect(text).toMatch(/lo corto abre a dos tercios aunque quede espacio, y un formulario largo abre a altura completa/);
		expect(text).toMatch(/Una sección conserva la altura de su hoja, salvo que la persona la cambie: entonces se queda como la dejó/);
	});

	it('says how a section moves and how many there may be one after another, as the sheet does it', () => {
		for (const name of ['Entrar a una sección', 'Regresar']) expect(rows.find((row) => row[0] === name)?.[2], name).toBe('sale en fast 150; entra en base 200');
		expect(rows.find((row) => row[0] === 'Entrar a una sección')?.[1]).toMatch(/primero sale lo que había y después entra lo nuevo, con un tramo de 16 desde la derecha/);
		expect(rules.join('\n')).toMatch(/Una sección puede abrir otra, hasta tres de profundidad/);
	});
});
