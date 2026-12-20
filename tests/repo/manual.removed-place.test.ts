import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { docs } from './playground/manual/docs/lists';

const example = (id: string) => readFileSync(fileURLToPath(new URL(`./playground/manual/docs/lists/${id}.svelte`, import.meta.url)), 'utf8');
const section = docs.sections.find((one) => one.id === 'removed-place');

describe('the Lists page of the manual shows the place a removed row or card leaves', () => {
	it('says that what is removed leaves its place with Deshacer for 8 s, one at a time, and what does not', () => {
		expect(section).toBeDefined();
		const rules = section!.blocks.flatMap((block) => (block.type === 'rules' ? block.items : [])).join('\n');
		expect(rules).toMatch(/deja su lugar con Deshacer \(<code>RemovedPlace<\/code>\)/);
		expect(rules).toMatch(/se cierra solo a los 8 s, con el tiempo detenido mientras el dedo o el foco están en la lista, y también cuando se quita otra cosa o se sale de la pantalla/);
		expect(rules).toMatch(/Hay un lugar a la vez en cada lista, el de lo último que se quitó/);
		expect(rules).toMatch(/Deshacer es una terciaria chica/);
		expect(rules).toMatch(/El lugar conserva la estructura de lo quitado, sea fila o tarjeta: solo cambian el relleno, que se va, y la línea, que se vuelve punteada; todo lo quitado queda atenuado, también la foto, sin ocultar nada/);
		expect(rules).toMatch(/Lo que se quita deslizando ya confirma con su gesto, sin preguntar, y también deja su lugar con Deshacer; lo que cambia sin irse, como un interruptor, se regresa con su mismo control/);
		expect(rules).not.toMatch(/no deja lugar/);
	});

	it('shows a row and a card removed from their menu with RemovedPlace', () => {
		const demos = section!.blocks.flatMap((block) => (block.type === 'demo' ? [block.id] : []));
		expect(demos).toEqual(['removed-place']);
		const code = example('removed-place');
		expect(code.match(/<RemovedPlace /g)).toHaveLength(2);
		expect(code).toContain('<RemovedPlace shape="card"');
		expect(code).toContain('undoName="Deshacer quitar {name}"');
		expect(code).toContain("label: 'Quitar'");
		expect(code).toContain("onclose={() => close('rows')}");
		expect(code).toContain("onclose={() => close('cards')}");
	});
});
