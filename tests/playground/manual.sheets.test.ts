import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { docs } from './manual/docs/sheets';

const dir = fileURLToPath(new URL('./manual/docs/sheets/', import.meta.url));
const examples = readdirSync(dir).map((file) => ({ id: file.replace('.svelte', ''), code: readFileSync(join(dir, file), 'utf8') }));
const blocks = docs.sections.flatMap((section) => section.blocks);
const rules = blocks.flatMap((block) => (block.type === 'rules' ? block.items : []));
const rows = blocks.flatMap((block) => (block.type === 'table' ? block.rows : []));
/** Everything the page says: its paragraphs, its rules and its rows, one by one. */
const said = [...blocks.flatMap((block) => (block.type === 'text' ? [block.text] : [])), ...rules, ...rows.map((row) => row.join(' | '))];
/** The heads of the sheets an example draws by hand. */
const heads = (code: string) => (/class="t-sheet[ "]/.test(code) ? [...code.matchAll(/<div class="t-sheet-head">([\s\S]*?)\n\t<\/div>/g)].map((one) => one[1]) : []);

describe('the Sheets page of the manual documents the sheet as it behaves', () => {
	it('lets the product decide with zones what goes in the foot, and gives the check only to the head that Telar draws', () => {
		expect(rules.join('\n')).toMatch(/Con <code>header<\/code> y <code>footer<\/code>, el producto decide qué acciones lleva la hoja y dónde van/);
		expect(rows.map((row) => row[0])).toContain('En el pie');
		expect(rows.find((row) => row[0] === 'Al final del contenido')?.[1]).toMatch(/la que debe verse siempre va en el pie/);
		for (const one of said) expect(one).not.toMatch(/nunca quedan fijas|La acción que termina la hoja es el check de su cabecera/);
		expect(rows.find((row) => row[0] === 'Arriba a la derecha, check')?.[1]).toMatch(/^Solo en la cabecera que dibuja Telar, hasta la v0\.16\.0/);
		expect(rules.filter((one) => /es el check|a lo más un botón|junto al check/.test(one)).every((one) => /cabecera que dibuja Telar/.test(one))).toBe(true);
	});

	it('names the check of the heads that Telar draws in its examples, and has no action that ends a sheet as a block button by hand', () => {
		for (const one of said) expect(one).not.toMatch(/abajo, fija|al fondo|fija abajo|botón abajo|botones abajo|acción principal flota/i);
		for (const { id, code } of examples) {
			expect(code, id).not.toMatch(/t-btn--primary t-btn--block/);
			// The Sheet of the actions of an element ends with none of them: nothing on the right of its head
			for (const head of heads(code)) expect(head, id).toMatch(id === '4-options-live-in-the-row' ? /<span><\/span>$/ : /class="t-iconbtn t-iconbtn--primary" aria-label="(Guardar|Listo)"/);
		}
		expect(examples.flatMap((one) => heads(one.code)).length).toBeGreaterThanOrEqual(3);
	});

	it('says the right of the head takes at most one button and never a menu, and the rest is in the menu of the row', () => {
		expect(said.join('\n')).toMatch(/a lo más un botón, nunca un menú/);
		expect(said.join('\n')).toMatch(/las demás acciones del elemento están en el menú de su fila/);
		for (const one of said) expect(one).not.toMatch(/menú de la esquina|a la derecha, menú|se usa el menú/i);
		for (const { id, code } of examples) for (const head of heads(code)) expect(head, id).not.toMatch(/aria-label="Opciones/);
		const inRow = examples.find((one) => one.id === '4-options-live-in-the-row')?.code ?? '';
		expect(inRow).toMatch(/class="t-row t-row--open"/);
		expect(inRow).toMatch(/class="t-sheet"[\s\S]*Duplicar[\s\S]*Compartir[\s\S]*Ocultar[\s\S]*<\/div>\s*<button [^>]*t-btn--danger t-btn--block[^>]*>[\s\S]*Eliminar/);
		for (const { id, code } of examples) expect(code, id).not.toMatch(/t-actsheet/);
	});

	it('says deleting is in the menu of the row and at the end of its edit sheet, and both confirm with the same dialog', () => {
		expect(rules.join('\n')).toMatch(/Eliminar está en el menú de la fila y, si el elemento tiene hoja de edición, también al final de ella\. En los dos lugares se confirma con el mismo diálogo/);
		expect(rows.find((row) => row[0] === 'Encima, diálogo')?.[1]).toMatch(/después de elegirlo en el menú de la fila o al final de la hoja/);
		for (const one of said) expect(one).not.toMatch(/Eliminar se elige en el menú de la fila/);
	});

	it('deletes from the end of the content with a Button and a Dialog, says why when it cannot, and no longer with SheetDelete', () => {
		const text = docs.sections.find((one) => one.id === 'delete-from-a-sheet')!.blocks.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('\n');
		for (const name of ['Button', 'Dialog', 'disabledReason', 'formaction']) expect(text).toContain(`<code>${name}</code>`);
		expect(text).toMatch(/se desplaza con él/);
		expect(rows.map((row) => row[0])).toContain('Al final del contenido');
		const code = (id: string) => examples.find((one) => one.id === id)!.code;
		for (const id of ['delete', 'delete-disabled']) expect(code(id), id).toMatch(/<Button [\s\S]*<\/div>\s*<\/Sheet>/);
		expect(code('delete')).toMatch(/popovertarget="([^"]+)"[\s\S]*<Dialog\s+id="\1"[\s\S]*formaction=/);
		expect(code('delete-disabled')).toMatch(/disabled disabledReason="/);
		for (const one of [...said, ...examples.map(({ code }) => code)]) expect(one).not.toMatch(/SheetDelete|t-sheet-delete/);
	});

	it('says in the states of a sheet that scrolling its content does not expand it, and when its height changes', () => {
		const states = docs.sections.filter((section) => ['1-medium', '2-expanded'].includes(section.id)).flatMap((section) => section.blocks);
		const text = states.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('\n');
		expect(text).toMatch(/Desplazar el contenido no la extiende/);
		expect(text).toMatch(/jalar hacia arriba el indicador o la cabecera/);
		expect(text).toMatch(/Tocar un campo que abre el teclado también la extiende/);
		expect(text).toMatch(/Al salir del campo recupera la altura que tenía, salvo que la persona la haya cambiado/);
		for (const one of said) expect(one).not.toMatch(/desplazar el cuerpo hacia arriba/i);
	});

	it('says that pulling a sheet down hides it from any section, and that the arrow, the veil and Escape go back one step', () => {
		const text = rules.join('\n');
		expect(text).toMatch(/La flecha \(o la X\) y Escape: en la hoja cierran, en una sección regresan un paso/);
		expect(text).toMatch(/Tocar el velo cierra la hoja completa desde cualquier sección, como jalarla hacia abajo: pregunta antes si ella o una sección tienen cambios sin guardar, y no cierra mientras guarda/);
		expect(text).not.toMatch(/el velo y Escape: en la hoja cierran, en una sección regresan/);
		expect(text).toMatch(/Jalar la hoja hacia abajo a media altura la cierra desde cualquier sección, y pregunta antes si ella o una sección tienen cambios sin guardar/);
		expect(text).toMatch(/A altura completa, jalarla hacia abajo la baja a media altura/);
		for (const one of said) expect(one).not.toMatch(/también regresa un paso en vez de cerrar/);
	});

	it('says where choosing keep editing takes the person: the last text field typed in, on the nearest screen with changes', () => {
		const text = rules.join('\n');
		expect(text).toMatch(/Seguir editando regresa al último campo de texto en el que se escribió, en la pantalla más cercana con cambios sin guardar/);
		expect(text).toMatch(/la visible primero/);
	});

	it('says the sheet is of the phone, and that on a computer it is centered only until v0.16.0, with Dialog in its place', () => {
		expect(said[1]).toMatch(/^La hoja es del teléfono: en tableta y computadora la tarea va en un <code>Dialog<\/code>/);
		const centered = said.filter((one) => /centrad[ao]/.test(one));
		expect(centered).toHaveLength(2);
		for (const one of centered) for (const name of ['v0.16.0', '<code>Dialog</code>']) expect(one).toContain(name);
	});

	it('says a sheet of only switches has no check', () => {
		expect(rules.join('\n')).toMatch(/Una hoja que solo tiene switches no lleva check: cada switch aplica al tocarlo y la hoja se cierra con la X/);
	});
	it('says how to disable the button that saves while there is nothing to save, with its rule and an example of the real sheet', () => {
		expect(said.join('\n')).toMatch(/Mientras no hay nada que guardar, el botón está deshabilitado: ni al tocarlo ni con Enter se envía nada/);
		expect(rules.join('\n')).toMatch(/Mientras no hay nada que guardar, el botón que guarda está deshabilitado/);
		expect(blocks.some((block) => block.type === 'demo' && block.id === 'nothing-to-save')).toBe(true);
		const code = examples.find((one) => one.id === 'nothing-to-save')?.code ?? '';
		expect(code).toMatch(/components\/Sheet\/Sheet\.svelte/);
		expect(code).toMatch(/form="nothing-to-save" disabled=\{/);
	});
	it('says how to put one action in the head of a sheet with nothing to save, with its row, its rule and an example of the real sheet', () => {
		expect(said.join('\n')).toMatch(/En su cabecera puede ir una acción sobre lo que muestra/);
		expect(rows.find((row) => row[0] === 'Arriba a la derecha, sin check')?.[1]).toMatch(/Una sola acción sobre lo que la hoja muestra/);
		expect(rules.join('\n')).toMatch(/Una hoja de consulta, sin check, puede llevar a la derecha de la cabecera una sola acción sobre lo que muestra/);
		expect(blocks.some((block) => block.type === 'demo' && block.id === 'head-action')).toBe(true);
		const code = examples.find((one) => one.id === 'head-action')?.code ?? '';
		expect(code).toMatch(/components\/Sheet\/Sheet\.svelte/);
		expect(code).toMatch(/\{#snippet header\(\)\}[\s\S]*aria-label="Compartir"[\s\S]*aria-label="Cerrar"[\s\S]*\{\/snippet\}/);
		expect(code).not.toMatch(/footer|navigator\./);
	});

	it('shows a sheet that saves a photo, saving and rejected by the server, and says how it sends without JavaScript', () => {
		const sheet = docs.sections.find((section) => section.id === 'task')!.blocks;
		const ids = sheet.flatMap((block) => (block.type === 'demo' ? [block.id] : []));
		expect(ids).toEqual(expect.arrayContaining(['save-photo', 'save-photo-busy', 'save-photo-rejected']));
		const text = sheet.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('\n');
		expect(text).toMatch(/formulario nativo completo/);
		expect(text).toMatch(/en un solo envío, también sin JavaScript/);
		expect(text).toMatch(/mejora ese mismo envío con <code>onsubmit<\/code>/);
		expect(text).toMatch(/la hoja se queda abierta, el error va bajo su campo y el producto regresa el foco a él\. El botón responde otra vez/);
		const code = (id: string) => examples.find((one) => one.id === id)!.code;
		for (const id of ['save-photo', 'save-photo-busy', 'save-photo-rejected']) {
			expect(code(id), id).toMatch(/action="[^"]+" method="post" enctype="multipart\/form-data"/);
			expect(code(id), id).toMatch(/<Upload[\s\S]*name="foto"/);
		}
		expect(code('save-photo')).toMatch(/new FormData\(event\.currentTarget/);
		expect(code('save-photo-busy')).toMatch(/\sbusy\s/);
		expect(code('save-photo-rejected')).toMatch(/aria-invalid="true"\]'\)\?\.focus/);
		expect(code('save-photo-rejected')).toMatch(/error=\{error/);
	});

	it('builds a task, a list of actions and a detail with the three zones, and with nothing of what leaves in v0.16.0', () => {
		const zoned = ['sheet-task', 'sheet-actions', 'nothing-to-save', 'head-action', 'save-photo', 'save-photo-busy', 'save-photo-rejected'];
		const written = examples.filter(({ id }) => zoned.includes(id));
		expect(written.map(({ id }) => id).sort()).toEqual([...zoned].sort());
		for (const { id, code } of written) expect(code, id).not.toMatch(/doneLabel|doneDisabled|headAction|\sdirty|discard|subtitle=/);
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

	it('says a row always opens a sheet, with up to three levels of sections and a confirmation on top, and that a sheet may have its own address', () => {
		const section = docs.sections.find((one) => one.id === 'a-row-opens-a-sheet');
		expect(section).toBeDefined();
		const text = section!.blocks.flatMap((block) => (block.type === 'text' ? [block.text] : block.type === 'rules' ? block.items : [])).join('\n');
		expect(text).toMatch(/Una fila siempre abre una hoja, nunca una página/);
		expect(text).toMatch(/hasta tres niveles debajo de la hoja, con una confirmación encima si hace falta/);
		expect(text).toMatch(/Una cuarta sección no se abre/);
		expect(text).toMatch(/recortar una foto o una lista de más de seis opciones[^.]*segunda sección/);
		expect(text).toMatch(/puede tener su propia dirección y abrirse desde varios lugares sin dejar de ser hoja/);
		const demos = section!.blocks.flatMap((block) => (block.type === 'demo' ? [block.id] : []));
		expect(demos).toEqual(['three-levels-settings', 'three-levels-list', 'three-levels-item']);
		const [settings, list, item] = demos.map((id) => examples.find((one) => one.id === id)!.code);
		expect(settings, 'the sheet closes with its X').toMatch(/aria-label="Cerrar"/);
		expect(list, 'a section goes back with its arrow and says where it comes from').toMatch(/aria-label="Regresar"[\s\S]*<h4>Avisos<\/h4>\s*<span>Ajustes<\/span>/);
		expect(item).toMatch(/aria-label="Regresar"[\s\S]*<span>Avisos<\/span>/);
		// Settings are short: two thirds, and its sections keep that height.
		for (const code of [settings, list, item]) expect(code).toMatch(/<div class="t-sheet">/);
	});
});
