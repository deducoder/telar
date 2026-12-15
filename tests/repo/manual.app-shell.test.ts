import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { docs } from './playground/manual/docs/navigation';

const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8');
const section = docs.sections.find((one) => one.id === 'tab-screen');

describe('a screen that goes on a phone and on a desktop gets its frame before JavaScript', () => {
	it('is told in the manual, beside the tab screen, with its rule', () => {
		const text = section!.blocks.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('\n');
		expect(text).toMatch(/<code>AppShell<\/code>: se escribe una vez/);
		expect(text).toMatch(/el servidor ya manda el marco que toca/);
		const rules = section!.blocks.flatMap((block) => (block.type === 'rules' ? block.items : []));
		expect(rules).toContain('Una pantalla que va en teléfono y en escritorio usa AppShell; nunca elige su marco con JavaScript ni escribe su contenido dos veces.');
	});

	it('is told in the README of each frame', () => {
		expect(read('../../components/DesktopShell/README.md')).toMatch(/usa `AppShell`: se escribe una vez y el CSS elige el marco por el ancho, de modo que el servidor ya manda el escritorio desde 1024 y el teléfono abajo, sin esperar a JavaScript/);
		expect(read('../../components/TabScreen/README.md')).toMatch(/usa `AppShell`, que desde 1024 la dibuja como `DesktopShell` sin esperar a JavaScript/);
	});
});
