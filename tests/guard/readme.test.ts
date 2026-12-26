import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { componentSources, components as componentsOf } from './components';
import { brokenLinks, missingPaths, readmes } from './readmes';
import { scratchDir } from './scratch';
import { INLINE_PIECES } from '../playground/inline';
import { offCanvas } from '../playground/manual/components';

const root = fileURLToPath(new URL('../../', import.meta.url));

/** The text under a `## <heading>` of the README, up to the next `## `. */
function section(readme: string, heading: string): string {
	const start = readme.indexOf(`\n## ${heading}\n`);
	if (start === -1) return '';
	const rest = readme.slice(start + heading.length + 5);
	const end = rest.indexOf('\n## ');
	return end === -1 ? rest : rest.slice(0, end);
}

describe('The README of tests/playground says how a piece is created or edited', () => {
	const text = section(readme(), 'How to create or edit a piece');

	function readme(): string {
		return readFileSync(join(root, 'tests/playground/README.md'), 'utf8');
	}

	it('has its own section', () => {
		expect(text).not.toBe('');
	});

	it('says the manual is the source of the system and the canvas stays as an example', () => {
		expect(text).toMatch(/el manual[^.]*es la fuente/i);
		expect(text).toMatch(/canvas de Telar[\s\S]{0,120}queda como ejemplo/i);
		expect(text).toContain('https://claude.ai/artifact/CPffx3togBFHvNSX7cKEkC');
	});

	it('says it is decided first in the manual', () => {
		expect(text).toMatch(/primero en el manual/i);
	});

	it('says it then enters a new version of Telar, declared in Jira', () => {
		expect(text).toMatch(/versión nueva de Telar/i);
		expect(text).toMatch(/Jira/);
	});

	it('says it is never done directly in the product', () => {
		expect(text).toMatch(/nunca se hace directo en el producto/i);
	});

	it('says only what is approved enters the manual', () => {
		expect(text).toMatch(/lo aprobado entra al manual/i);
		expect(text).toMatch(/propuestas y opciones rechazadas no/i);
	});
});

describe('README presents Telar by its origin', () => {
	const readme = readFileSync(join(root, 'README.md'), 'utf8');

	it('says in its first line that it is made in Chiapas and what it wants using an app to feel like', () => {
		expect(readme.split('\n').filter((line) => line.trim() && !line.startsWith('#'))[0]).toBe('Telar es un sistema de diseño hecho en Chiapas, pensado para que usar una app se sienta tan sencillo como abrir un cuaderno que ya conoces.');
		expect(section(readme, 'What it is')).toContain('(tokens, estilos y componentes de Svelte, en modo claro y oscuro)');
	});

	it('tells its origin by the warp of a loom and what it wants to feel like, and names no city and no communities', () => {
		const origin = section(readme, 'Origin');
		for (const paragraph of ['Un telar empieza con hilos tensos que no se mueven: la urdimbre. En la tela terminada casi no se ven, pero sostienen todo lo que se teje encima.', 'Telar hace ese trabajo en nuestras pantallas. Pone debajo los mismos colores, las mismas letras y las mismas piezas, siempre en su lugar, para que cada app teja encima lo suyo sin empezar de cero.', 'Así, quien abre una pantalla por primera vez ya sabe dónde mirar y qué tocar. Esa es la idea: que se sienta tranquilo, ordenado y de confianza, también para quien casi no usa el teléfono. Por eso Telar prefiere lo que la gente ya conoce a lo que sorprende, y lo claro al adorno.']) expect(origin).toContain(paragraph);
		expect(readme).not.toMatch(/San Cristóbal|comunidades/);
	});
});

describe('README is the short page of the repository', () => {
	const readme = readFileSync(join(root, 'README.md'), 'utf8');

	it('has only what Telar is, its name, how it is installed, used and upgraded, where a component is read, who may contribute and its license', () => {
		expect([...readme.matchAll(/^#{2,} (.+)$/gm)].map((found) => found[1])).toEqual(['What it is', 'Origin', 'Install', 'Use', 'Upgrade', 'Components', 'Contributing', 'License']);
	});

	it('presents Telar as a public library of components and never says it is private or asks for a key', () => {
		expect(section(readme, 'What it is')).toContain('Es una librería pública de componentes: cualquiera la puede instalar y usar, sin pedir acceso.');
		expect(readme).not.toMatch(/privad[oa]|deploy key|llave|TELAR_DEPLOY_KEY|ssh-agent/i);
	});

	it('names its license and links its file', () => {
		expect(section(readme, 'License')).toMatch(/licencia MIT[^\n]*\]\(LICENSE\)/);
	});

	it('shows a component inside an element with the class telar, imported by its public path', () => {
		expect(section(readme, 'Use')).toMatch(/import Button from "@deducoder\/telar\/components\/Button\.svelte";[\s\S]*class="telar"[\s\S]*<Button>/);
	});

	it('says how to upgrade: read the changelog, install the new version and run telar-check', () => {
		const upgrade = section(readme, 'Upgrade');
		const steps = ['(CHANGELOG.md)', 'npm install @deducoder/telar@X.Y.Z', 'npx telar-check src tests'].map((step) => upgrade.indexOf(step));
		expect(steps).not.toContain(-1);
		expect(steps).toEqual([...steps].sort((a, b) => a - b));
	});

	it('says Telar takes no code contributions for now, and the repository has no CONTRIBUTING.md', () => {
		expect(section(readme, 'Contributing')).toContain('Por ahora Telar no recibe contribuciones de código.');
		expect(existsSync(join(root, 'CONTRIBUTING.md'))).toBe(false);
	});
});

describe('README says how a product installs and uses Telar', () => {
	const readme = readFileSync(join(root, 'README.md'), 'utf8');
	const install = section(readme, 'Install');
	const usage = section(readme, 'Use');
	const attributes = section(readFileSync(join(root, 'tokens/README.md'), 'utf8'), 'Accent, type pair and mode');

	it('installs from npm by the name of the package, and not by a Git tag', () => {
		expect(install).toContain('npm install @deducoder/telar\n');
		expect(readme).not.toMatch(/git\+ssh|tag de Git/);
	});

	it('asks for no key: no README of the repository or of a folder speaks of a deploy key or an SSH key', () => {
		for (const path of readmes(root)) expect(readFileSync(join(root, path), 'utf8'), path).not.toMatch(/deploy key|TELAR_DEPLOY_KEY|llave (SSH|privada|pública)|ssh-agent/i);
	});

	it('says how to load tokens.css, telar.css and the fonts of the pairs in use', () => {
		expect(usage).toMatch(/@deducoder\/telar\/tokens\.css/);
		expect(usage).toMatch(/@deducoder\/telar\/telar\.css/);
		expect(usage).toMatch(/fuentes de los pares que usa/i);
		expect(usage).toMatch(/solo nombra las familias/i);
	});

	it('says how to set data-accent, data-type and data-theme and what happens without them', () => {
		for (const attr of ['data-accent', 'data-type', 'data-theme']) expect(attributes).toContain(attr);
		expect(attributes).toMatch(/sin `data-accent`[^.]*Añil/i);
		expect(attributes).toMatch(/sin `data-type`[^.]*Sobria/i);
		// Without it a .telar takes the mode of the nearest ancestor and, with none, follows the system
		expect(attributes).toMatch(/sin `data-theme`[^\n]*ancestro[^\n]*prefers-color-scheme/i);
	});

	it('lists every accent and every type pair that tokens.css defines', () => {
		const css = readFileSync(join(root, 'dist/tokens.css'), 'utf8');
		const accents = [...css.matchAll(/^\.telar\[data-accent="([^"]+)"\]\{/gm)].map((m) => m[1]);
		const pairs = [...css.matchAll(/^\.telar\[data-type="([^"]+)"\]\{/gm)].map((m) => m[1]);
		expect(accents.length).toBeGreaterThan(0);
		expect(pairs.length).toBeGreaterThan(0);
		for (const id of [...accents, ...pairs]) expect(attributes).toContain(`\`${id}\``);
	});

	it('says the accent applies to the whole product and the pair only to its content', () => {
		expect(attributes).toMatch(/acento[^.]*todo el producto/i);
		expect(attributes).toMatch(/par tipográfico[^.]*solo[^.]*contenido/i);
	});
});

describe('The README of Theme says how to set the mode before the first paint', () => {
	const readme = readFileSync(join(root, 'components/Theme/README.md'), 'utf8');
	const usage = section(readme, 'Use');

	it('says how to include theme-boot.js in the head, before the style sheets', () => {
		expect(usage).toMatch(/@deducoder\/telar\/theme-boot\.js/);
		expect(usage).toMatch(/<script [^>]*data-storage-key="/);
		expect(usage).toMatch(/<head>[\s\S]*theme-boot[\s\S]*<link/);
	});

	it('says its storage key has to be the one of Theme and that it sets data-theme on html only for light or dark', () => {
		expect(usage).toMatch(/storageKey[^\n]*Theme|Theme[^\n]*storageKey/);
		expect(usage).toMatch(/`<html>`/);
		expect(usage).toMatch(/claro u oscuro/i);
	});
});

describe('Each README names the files of the package where they are', () => {
	const readme = [...readmes(root), 'components/Theme/README.md'].map((path) => readFileSync(join(root, path), 'utf8')).join('\n');

	it('has every file it tells a product to copy from node_modules/@deducoder/telar', () => {
		const paths = [...readme.matchAll(/node_modules\/@deducoder\/telar\/([\w./-]+\w)/g)].map((found) => found[1]);
		expect(paths.length).toBeGreaterThanOrEqual(2);
		expect(paths.filter((path) => !existsSync(join(root, path)))).toEqual([]);
	});
});

describe('Each README names only what the repository has', () => {
	it('points its links to a file and a heading that exist', () => {
		const paths = [...readmes(root), ...componentsOf(root).map(({ name }) => `components/${name}/README.md`)];
		expect(brokenLinks(root, paths)).toEqual([]);
	});

	it('names a path of the repository only when it is there', () => {
		expect(missingPaths(root, readmes(root))).toEqual([]);
	});

	it('names the link and the path that lead nowhere', () => {
		const dir = scratchDir('readmes');
		try {
			mkdirSync(join(dir, 'check'));
			// What a product installs is not of the repository
			mkdirSync(join(dir, 'node_modules'));
			writeFileSync(join(dir, 'check/README.md'), '## One heading\n');
			writeFileSync(join(dir, 'README.md'), '`node_modules/@deducoder/telar/gone.js` [a](check/README.md#one-heading) [b](check/README.md#other) [c](gone.md) [d](https://github.com/deducoder/telar/blob/develop/gone.md) [e](https://example.com/gone.md)\n`check/README.md` `check/gone.js` `check/<Nombre>.js` `telar/check/gone.js` `npm test`\n');
			expect(brokenLinks(dir, ['README.md'])).toEqual(['README.md: check/README.md#other', 'README.md: gone.md', 'README.md: https://github.com/deducoder/telar/blob/develop/gone.md']);
			expect(missingPaths(dir, ['README.md'])).toEqual(['README.md: check/gone.js']);
		} finally {
			rmSync(dir, { recursive: true, force: true });
		}
	});
});

describe('README says where each component is read', () => {
	const readme = readFileSync(join(root, 'README.md'), 'utf8');
	const components = section(readme, 'Components');

	it('has its own section, one paragraph with no entry per component', () => {
		expect(components.trim()).not.toBe('');
		expect(components.trim()).not.toContain('\n');
		for (const { name } of componentsOf(root)) expect(readme, name).not.toContain(`\n### ${name}\n`);
	});

	it('links the template that the README of every component follows', () => {
		expect(components).toContain('[template](https://github.com/deducoder/telar/blob/develop/.github/COMPONENT_README_TEMPLATE.md)');
	});

	it('says each one is read in its README, also in the installed package, and seen in the manual', () => {
		expect(components).toContain('`components/<Nombre>/README.md`');
		expect(components).toContain('`dist/svelte/<Nombre>/README.md`');
		expect(components).toContain('el manual, https://telar.deducoder.com');
	});

	it('says that what is read comes from the product, and where the texts a component brings by default are', () => {
		expect(components).not.toMatch(/ningún componente trae texto propio/i);
		expect(components).toContain('Lo que se lee llega del producto por una prop o un snippet');
		expect(components).toContain('el texto que un componente trae por omisión, en español, está en la tabla de su README, y el producto lo puede cambiar');
	});

	it('says the CSS-only pieces are used with their t-* classes and have no component', () => {
		expect(components).toMatch(/solo CSS/i);
		expect(components).toMatch(/clases `t-\*`/);
		expect(components).toMatch(/no tienen componente/i);
	});

	it('names only classes that telar.css has in the CSS-only pieces', () => {
		const pieces: string[] = Object.keys(JSON.parse(readFileSync(join(root, 'styles', 'pieces.json'), 'utf8')));
		const cssOnly = section(readFileSync(join(root, 'styles/README.md'), 'utf8'), 'CSS-only pieces');
		const classes = [...cssOnly.matchAll(/`(t-[a-z0-9_-]*[a-z0-9])`/g)].map((match) => match[1]);
		expect(classes.length).toBeGreaterThan(0);
		for (const name of classes) expect(pieces, name).toContain(name);
	});

	it('says the components need Svelte 5', () => {
		expect(readme).toMatch(/Svelte 5/);
	});
});

describe('The README of tests/browser says how to run only the browser tests', () => {
	const readme = readFileSync(join(root, 'tests/browser/README.md'), 'utf8');
	const tests = section(readme, 'Tests');
	const scripts = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).scripts;

	it('has its own section', () => {
		expect(tests).not.toBe('');
	});

	it('names the script that runs only the browser tests', () => {
		expect(tests).toContain('npm run test:browser');
		expect(scripts['test:browser']).toMatch(/vitest run .*browser/);
	});

	it('says npm test runs them too and where the browser tests live', () => {
		expect(tests).toMatch(/npm test/);
		expect(tests).toMatch(/\.browser\.test\.ts/);
		expect(tests).toMatch(/Chromium/);
	});

	it('says both engines test:browser runs, what test:webkit runs and how TELAR_ENGINE picks one, with Chromium by default', () => {
		expect(scripts['test:browser']).toBe('TELAR_ENGINE=chromium vitest run .browser.test && TELAR_ENGINE=webkit vitest run .browser.test');
		expect(scripts['test:webkit']).toBe('TELAR_ENGINE=webkit vitest run .browser.test');
		expect(scripts.test).toBe('vitest run');
		expect(tests).toContain('`npm run test:browser` las corre primero en Chromium y después en WebKit, y `npm run test:webkit`, solo en WebKit.');
		expect(tests).toContain('La variable `TELAR_ENGINE` (`chromium` o `webkit`) elige el motor de una corrida, también la de `npm test`, que sin ella usa Chromium.');
		expect(tests).not.toContain('que corren en Chromium real');
		expect(tests).not.toContain('en Chromium, en claro u oscuro');
	});
});

describe('The README of tests/browser lists the scenarios to review on the iPhone before a release', () => {
	const readme = readFileSync(join(root, 'tests/browser/README.md'), 'utf8');
	const checklist = section(readme, 'Release checklist on the iPhone');
	const dir = join(root, 'tests', 'browser', 'scenarios');

	/** The scenarios that mark themselves with `export const device = { title, note, steps }` in their module script. */
	const device = readdirSync(dir)
		.filter((file) => file.endsWith('.svelte'))
		.map((file) => {
			const source = readFileSync(join(dir, file), 'utf8');
			const mark = source.match(/export const device = \{([\s\S]*?)\n\t\};/)?.[1];
			return {
				name: file.replace('.svelte', ''),
				title: mark?.match(/title: '([^']+)'/)?.[1],
				note: mark?.match(/note: '([^']+)'/)?.[1],
				steps: [...(mark?.match(/steps: \[([\s\S]*?)\]/)?.[1] ?? '').matchAll(/'([^']+)'/g)].map((step) => step[1])
			};
		})
		.filter((scenario) => scenario.title);

	it('has its own section', () => {
		expect(checklist).not.toBe('');
	});

	it('marks at least one scenario as device', () => {
		expect(device.length).toBeGreaterThan(0);
	});

	it('lists every scenario marked device, with its title and its note', () => {
		for (const { name, title, note } of device) {
			expect(checklist, name).toContain(`\`${name}\``);
			expect(checklist, name).toContain(title!);
			expect(note, name).toBeTruthy();
			expect(checklist, name).toContain(note!);
		}
	});

	it('gives every scenario marked device at least one step to follow', () => {
		for (const { name, steps } of device) expect(steps.length, name).toBeGreaterThan(0);
	});
});

describe('The README of tests/visual says when the captures are compared', () => {
	const captures = section(readFileSync(join(root, 'tests/visual/README.md'), 'utf8'), 'Capturas');

	it('says the Visual workflow is launched by hand on develop before each release, which does not go on when it fails', () => {
		expect(captures).toMatch(/a mano el workflow `Visual`/);
		expect(captures).toMatch(/sobre `develop`, antes de cada release/);
		expect(captures).toMatch(/Si falla, el release no sigue/);
		expect(captures).toContain('gh workflow run Visual --ref develop');
		expect(captures).not.toMatch(/en cada push a `develop`/i);
	});
});

describe('The README of tests/playground says how to open the playground and the harness on a phone', () => {
	const readme = readFileSync(join(root, 'tests/playground/README.md'), 'utf8');
	const playground = section(readme, 'Playground');

	it('has its own section', () => {
		expect(playground).not.toBe('');
	});

	it('says the Deploy workflow publishes it at telar.deducoder.com on every push to main, or by hand from main, and that it is public', () => {
		expect(playground).toMatch(/en cada push a `main`/);
		expect(playground).toMatch(/a mano sobre `main`/);
		expect(playground).not.toMatch(/cada push a `develop`|Se publica al lanzar a mano/i);
		expect(playground).toContain('https://telar.deducoder.com');
		expect(playground).toMatch(/Es público/);
		expect(playground).not.toMatch(/pages\.dev|Cloudflare Access/);
	});

	it('says that each state fills the width, except the inline pieces it names', () => {
		expect(playground).toMatch(/Cada estado ocupa todo el ancho/);
		for (const name of INLINE_PIECES) expect(playground, name).toContain(name);
	});

	it('says how to open the local harness on the phone with vite --host', () => {
		expect(playground).toContain('npm run playground');
		expect(playground).toContain('vite --host');
	});

	it('says the root opens the start of the manual, with no other home, and the addresses that open a page directly', () => {
		expect(playground).toContain('La raíz abre el inicio del manual: la página Start, la misma que `?doc=start`');
		expect(playground).toContain('no hay otra portada');
		expect(playground).not.toContain('Open the manual');
		expect(playground).toMatch(/búsqueda/i);
		expect(playground).toMatch(/claro u oscuro/i);
		expect(playground).toMatch(/nunca se guarda/);
		expect(playground).toMatch(/quita `theme` de la dirección/);
		expect(playground).toMatch(/fondo del documento es el del tema[^.]*`color-scheme`[^.]*`theme-color`[^.]*`\?screen=`/);
		expect(playground).toContain('?scenario=');
		expect(playground).toContain('?fixture=');
	});

	it('says the pieces are galleries with every state named, and the address of each', () => {
		expect(playground).toMatch(/Pieces/);
		expect(playground).toContain('?piece=');
		expect(playground).toMatch(/cada estado con su nombre/i);
		expect(playground).toContain('checks');
		expect(playground).toContain('opens');
		expect(playground).toMatch(/capas/i);
		expect(playground).toMatch(/nombres técnicos[^.]*en inglés/i);
		expect(playground).toContain('playground.names.test.ts');
	});

	it('says what is set up by hand once: the two secrets and what the token may do', () => {
		expect(playground).toContain('Edit Cloudflare Workers');
		expect(playground).toContain('`wrangler.jsonc`');
		expect(playground).toContain('CLOUDFLARE_API_TOKEN');
		expect(playground).toContain('CLOUDFLARE_ACCOUNT_ID');
		expect(playground).toMatch(/antes del primer lanzamiento/i);
	});
});

describe('The README of styles says how the wide photo card works', () => {
	const readme = readFileSync(join(root, 'styles/README.md'), 'utf8');

	it('names its classes, its photo, its plate, its lines and its icon button', () => {
		expect(readme).toContain('`t-card--wide`');
		expect(readme).toContain('`t-card-desc`');
		expect(readme).toContain('ocupa toda la columna con foto 1:1');
		expect(readme).toContain('`t-card-plate`, a 16 de los bordes');
		expect(readme).toContain('el botón de icono de su acción');
	});

	it('says that with two or more items to highlight the product uses the featured row instead', () => {
		expect(readme).toContain('Con dos o más elementos que destacar, el producto usa la fila de destacados en lugar de la tarjeta ancha');
	});

	it('says that the section head can show until when the wide card is valid, with the text of the product', () => {
		expect(readme).toContain('El encabezado de la sección que lleva la tarjeta ancha puede decir hasta cuándo vale');
		expect(readme).toContain('con el texto que da el producto');
	});
});

describe('The README of styles says how the featured photo card works', () => {
	const readme = readFileSync(join(root, 'styles/README.md'), 'utf8');

	it('names its class, its width, its photo, its lines and the foot of the grid', () => {
		expect(readme).toContain('`t-card--feature`');
		expect(readme).toContain('mide una vez y media la de la rejilla');
		expect(readme).toContain('foto 1:1, nombre hasta en dos renglones y descripción hasta en dos');
		expect(readme).toContain('el pie de la cuadrícula');
	});
});

describe('The README of tests/playground says in which language the controls of the manual are', () => {
	const readme = readFileSync(join(root, 'tests/playground/README.md'), 'utf8');

	it('says they are in Spanish, as in the canvas, unlike the rest of the playground', () => {
		expect(readme).toMatch(/Los controles del manual \(Menú, Buscar, el tema y la marca "Documentación"\) van en español, como en el canvas/);
	});
});

describe('The README of tests/playground says how each page of the manual ends', () => {
	const readme = readFileSync(join(root, 'tests/playground/README.md'), 'utf8');

	it('says every page ends with the content footer, with what Telar is and its main links, and the screens of an example do not', () => {
		expect(readme).toContain('Cada página del manual termina con un pie hecho con el Content footer de Telar (`t-foot`, página Footer del manual');
		expect(readme).toContain('al repositorio (https://github.com/deducoder/telar), a sus versiones publicadas (`/releases`) y a la página Start del manual');
		expect(readme).toContain('`?screen=`, `?piece=`, `?scenario=` y `?fixture=` no lo llevan');
	});

	it('says its wide form goes by the width of the footer and not of the window', () => {
		expect(readme).toContain('toma la forma de escritorio (`t-foot--wide`) cuando el pie mide 760 o más: decide su ancho y no el de la ventana');
	});
});

describe('The README of tests/playground says how the search of the manual is built', () => {
	const readme = readFileSync(join(root, 'tests/playground/README.md'), 'utf8');

	it('says it is the command palette a product gets, and that it also finds sections and offers actions', () => {
		expect(readme).toContain('Es la paleta de comandos que recibe un producto, `CommandPalette` (ver su README)');
		expect(readme).toContain('«Sin resultados para» y lo que se escribió');
		expect(readme).toContain('las secciones de cada página, que la abren en su `#id`');
		expect(readme).toContain('También ofrece tres acciones: cambiar el tema, copiar la instalación (si el navegador no deja copiar, el comando queda en un `Dialog` con su `CodeBlock`) y abrir GitHub.');
		expect(readme).toContain('Sin texto muestra además los recientes y accesos a Typography, Inputs y Sheets.');
		expect(readme).not.toContain('no es una pieza nueva');
		const search = readFileSync(join(root, 'tests/playground/manual/ManualSearch.svelte'), 'utf8');
		expect(search).toContain('<CommandPalette');
		expect(search).toContain("['foundations/typography', 'components/inputs', 'components/sheets']");
		expect([...search.matchAll(/\{ id: '(\w+)', title:/g)].map((one) => one[1])).toEqual(['theme', 'install', 'github']);
	});
});

describe('The README of tests/playground says the color pages of the manual read the tokens', () => {
	const text = readFileSync(join(root, 'tests/playground/README.md'), 'utf8');

	it('says the values come from tokens.json and that the contrast of a role is computed and checked against 4.5:1', () => {
		expect(text).toContain('Las páginas de color (Brand palette, UI neutrals, Color roles y Accent palette) leen `tokens/tokens.json` al construir el manual');
		expect(text).toContain('sin copiar ningún valor a mano: un cambio de token se ve en la página');
		expect(text).toContain('dicen si cumple 4.5:1 (3:1 para el borde de control, `line-strong`)');
	});
});

describe('The README of tests/playground says each component page of the manual is one board of the canvas', () => {
	const text = readFileSync(join(root, 'tests/playground/README.md'), 'utf8');

	it('says there is a page per board, written in docs/<board>.ts with an example file for each demo', () => {
		expect(text).toContain('Cada tablero de componentes del canvas (01 Buttons a 09 Desktop, y 10 Docs, el marco del manual, por su pieza On this page) tiene su página en `components/`, y la lista está en `tests/playground/manual/components.ts`');
		expect(text).toContain('La página de un tablero se escribe en `tests/playground/manual/docs/<tablero>.ts`');
		expect(text).toContain('cada ejemplo es un archivo `docs/<tablero>/<ejemplo>.svelte`, que es el código que un producto pega tal cual');
		expect(text).toContain('La página termina con Which one y Rules cuando el tablero los tiene');
	});

	it('says there are also pages the canvas does not draw, listed apart', () => {
		expect(text).toContain('Además hay veintitrés páginas que el canvas no dibuja aparte, Command palette, Copy button, Field, DatePicker, TimePicker, RangeField, Autocomplete, Figures, Badges, QR code, Menus, Dialog, Side panel, Tab screen, Steps, Tabs, Progress, Meter, Pagination, Breadcrumbs, Choice, Checkbox y Switch (`offCanvas`, en el mismo archivo)');
		expect(text).not.toContain('sumar un tablero al canvas es sumarlo ahí');
		expect(offCanvas.map((one) => one.board)).toEqual(['Command palette', 'Copy button', 'Field', 'DatePicker', 'TimePicker', 'RangeField', 'Autocomplete', 'Figures', 'Badges', 'QR code', 'Menus', 'Dialog', 'Side panel', 'Tab screen', 'Steps', 'Tabs', 'Progress', 'Meter', 'Pagination', 'Breadcrumbs', 'Choice', 'Checkbox', 'Switch']);
	});

	it('says each example has its code block, with the Svelte of its file and the HTML from what it draws', () => {
		expect(text).toContain('una barra con "Ver código" / "Ocultar código"');
		expect(text).toContain('el Svelte es el archivo del ejemplo y el HTML es lo que dibuja en ese momento');
		expect(text).toContain('solo se ofrece cuando el Svelte lleva script');
	});

	it('says a piece that an example only opens is drawn open in a window of its own, and that the states of a screen are one example', () => {
		expect(text).toContain('lo dibuja ya abierto (`drawn`, con su alto en px): una ventana propia dentro de su caja, a todo su ancho');
		expect(text).toContain('es un solo ejemplo (`states`): una pastilla por estado arriba');
		expect(text).toContain('queda a 12 de él y a 24 del anterior');
	});

	it('says an example is the loose component with no device mock and opens full screen at its own address, with the safe areas and a way back, and that its bar no longer links there', () => {
		expect(text).toContain('Cada ejemplo es el componente suelto e interactivo, sin maqueta de teléfono ni de ningún dispositivo');
		expect(text).toContain('el toast se repite en ciclo y se pausa con un botón');
		expect(text).toContain('Un ejemplo más ancho que su caja se desliza de lado dentro de ella hasta su último elemento, y la página nunca se desliza de lado');
		expect(text).toContain('En los estados de Buttons es cada fila la que se desliza por su cuenta, hasta Disabled, con el nombre de su variante fijo encima');
		expect(text).not.toContain('"Abrir a pantalla completa"');
		expect(text).not.toContain('"Abrir en el playground"');
		expect(text).toContain('la línea de importación con su botón Copiar y el ícono de GitHub');
		expect(text).toContain('sin insignias de estado, capa ni tablero');
		expect(text).toContain('Copiar código (copia el Svelte sin abrir el código), Reiniciar ejemplo');
		expect(text).toContain('`?screen=components/selection/switch`');
		expect(text).toContain('`env(safe-area-inset-*)`');
		expect(text).toContain('un botón Volver que regresa a la página del componente en el ejemplo');
	});
});

describe('The README of tests/playground says every page of the manual has its On this page, made of the headings of the page', () => {
	const text = readFileSync(join(root, 'tests/playground/README.md'), 'utf8');

	it('says the list comes from the h2 and h3 of the page and never from a hand list, with an id and the section in the address', () => {
		expect(text).toContain('hecha de sus propios encabezados h2 y h3');
		expect(text).toContain('nunca de una lista escrita a mano');
		expect(text).toContain('A cada encabezado sin `id` le pone uno hecho de su texto');
		expect(text).toContain('`?doc=ruta#id`');
	});

	it('says it is the rail from 1024 and the bar with progress at every size, with what each shows of a short page', () => {
		expect(text).toContain('De 1024 en adelante es el riel fijo a la derecha; en todos los tamaños va además la barra con avance (`progress`) del mismo componente');
		expect(text).toContain('se queda pegada bajo la barra superior mientras la página baja y, cuando el título se va, dice las migas de la página');
		expect(text).toContain('La barra solo dice dónde va la página y no abre nada: las secciones se eligen en el riel');
		expect(text).not.toContain('toda la barra abre las secciones en una hoja');
		expect(text).toContain('El riel pide al menos dos secciones; con una, la barra muestra solo su nombre, y sin secciones no sale nada');
		expect(text).not.toContain('abre la lista ahí mismo, sin hoja');
	});

	it('says the menu of the manual opens in a sheet at half height on a phone, which grows to full when dragged up', () => {
		expect(text).toContain('el menú se abre como una hoja a media altura (`Sheet`) con el botón Menú');
		expect(text).toContain('arrastrada hacia arriba queda completa y hacia abajo se cierra');
		expect(text).toContain('La página abierta va marcada y a la vista en la lista');
		expect(text).not.toContain('el menú se abre como una hoja completa (`Sheet`)');
		expect(text).toContain('en el menú lateral del escritorio y en la hoja del teléfono');
		expect(text).not.toContain('detrás de la página (`Drawer`)');
	});
});

describe('The README of tests/playground says how the rule pages of the manual draw their examples', () => {
	const text = readFileSync(join(root, 'tests/playground/README.md'), 'utf8');

	it('says each example is drawn once, in the theme in use, and that what teaches to build a screen is written and draws none', () => {
		expect(text).toContain('Cada ejemplo de una página del manual aparece una sola vez, en el tema en uso, dentro de un marco que lo delimita y sin el nombre del tema encima');
		expect(text).toContain('Cambia con el botón de tema, sin sumar pasos al historial');
		expect(text).toContain('La excepción a esa regla son las comparaciones de color: UI neutrals, Color roles y Accent palette ponen claro y oscuro lado a lado');
		expect(text).toContain('Accent palette deja además probar un acento en un botón, un elemento elegido y un enlace, en los dos modos; la elección solo cambia esa muestra');
		expect(text).not.toContain('solo las tablas de color muestran los valores de ambos');
		expect(text).toContain('Los ejemplos reciben el tema del marco de la página (`useTheme`, de `theme.svelte.ts`)');
		expect(text).not.toContain('dibujan cada ejemplo dos veces');
		expect(text).toContain('Lo que enseña a armar una pantalla (Screens and order, Screen flows, Desktop screens y Detail sheet) va en reglas escritas, sin ejemplos: ninguna página del manual dibuja la pantalla de un dispositivo');
	});
});

describe('The README of tests/playground says a page of the manual loads in its theme', () => {
	it('names where the background is painted before the manual runs, and in which order the theme is picked', () => {
		expect(readFileSync(new URL('../../tests/playground/README.md', import.meta.url), 'utf8')).toContain('un script en el `<head>` de `tests/browser/index.html` ya pinta el fondo del tema en que abrirá (el de `?theme=`, si no el guardado en el dispositivo y si no el del sistema)');
	});
});

describe('The README of tests/playground says the foundations pages of the manual read the tokens', () => {
	const text = readFileSync(join(root, 'tests/playground/README.md'), 'utf8');

	it('says Typography, Type scale, Space, Layout, Radius and Motion show each token with a live example in the theme in use, and what Motion does with reduced motion', () => {
		expect(text).toContain('Las páginas de Typography, Type scale, Space, Layout, Radius y Motion leen también `tokens/tokens.json` al construir el manual');
		expect(text).toContain('y un ejemplo hecho con él, en el tema en uso; un cambio de token cambia el ejemplo');
		expect(text).toContain('con movimiento reducido, no se desplazan, duran 120 ms y no rebotan');
	});
});

describe('The README of tests/playground says how the menu of the manual is made', () => {
	const readme = readFileSync(join(root, 'tests/playground/README.md'), 'utf8');

	it('says each page names its family, where the families are listed and which they are', () => {
		expect(readme).toContain('exporta `page` con su `title`, su `group` (Start, Components o Foundations), su `family` y su `order` (su lugar en la familia; Start no lleva familia)');
		expect(readme).toContain('Las familias y su orden están en un solo lugar, `families` de `tests/playground/manual/routes.ts`');
		expect(readme).toContain('en Components, Acciones y entrada, Contenido, Avisos, Superficies, Navegación y Estructura; en Foundations, Color, Tipografía, Forma y movimiento, Pantallas y accesibilidad, y Contrato');
	});

	it('says the two sections fold, one open at a time, and how the menu opens', () => {
		expect(readme).toContain('Start es un enlace suelto arriba de dos secciones plegables, Components y Foundations, cada una con su número de páginas');
		expect(readme).toContain('Al abrir el menú está abierta solo la sección de la página actual (Components en Start), y hay a lo más una abierta: abrir una cierra la otra, y tocar la abierta la cierra');
		expect(readme).toContain('Es la lista de contenido de Telar (`Contents`, con la pieza `t-contents`), sin caja');
	});

	it('says both headers stay in view', () => {
		expect(readme).toContain('Los dos encabezados siguen a la vista en cualquier posición del menú: Components se pega arriba y Foundations, debajo de él, y mientras no se llega a su lugar se queda al fondo');
		expect(readme).toContain('en el escritorio va en una columna de 272 que se desplaza sola y deja sus 8 de la derecha a la barra de desplazamiento');
		expect(readme).toContain('cada uno se pinta con el fondo de la página (`surface`) a todo el ancho de la lista');
	});
});

describe('README sets every heading apart', () => {
	it('leaves a blank line before each one', () => {
		for (const path of readmes(root)) {
			const lines = readFileSync(join(root, path), 'utf8').split('\n');
			expect(lines.filter((line, at) => at > 0 && /^#{2,3} /.test(line) && lines[at - 1] !== ''), path).toEqual([]);
		}
	});
});

describe('The README of styles lists the CSS-only pieces and points to the manual for their markup', () => {
	const readme = readFileSync(join(root, 'styles/README.md'), 'utf8');
	const pieces = section(readme, 'CSS-only pieces');

	it('has a row for the icon button, the field, the check with its text and the legal text', () => {
		const rows = {
			'Icon button': ['t-iconbtn', 't-iconbtn--primary', 't-iconbtn--secondary', 't-iconbtn--plain', 't-iconbtn--danger', 't-iconbtn--float', 't-iconbtn--large'],
			'Field and input': ['t-field', 't-input', 't-label-row'],
			'Check with its text': ['t-checkline'],
			'Legal text': ['t-legal', 't-legal-date']
		};
		for (const [piece, classes] of Object.entries(rows)) {
			expect(pieces).toContain(`\n| ${piece} | ${classes.map((name) => `\`${name}\``).join(', ')} |\n`);
		}
	});

	it('says the markup of each piece is in the manual and not in the canvas', () => {
		expect(pieces).toContain('El marcado de cada pieza (qué elemento lleva cada clase y qué atributos de accesibilidad) está en el manual y en las galerías de su playground (ver `tests/playground/README.md`): los ejemplos y las pantallas del manual y `tests/playground/pieces/`.');
		expect(pieces).not.toContain('está en el canvas de Telar');
	});

	it('names the pieces of the table that also have a component, which exists, and counts them', () => {
		const sentence = 'Algunas también tienen componente: Button (`Button`), Add button (`AddButton`), Bottom action (`BottomAction`), Field and input (`Field`), Public page header (`PubHead`), Badge (`Badge`), Meter (`Meter`), Card (`Card`), Card with actions (`Card`), Overview card (`OverviewCard`), Figures (`Figures`), Notice (`Notice`), Steps (`Steps`), Breadcrumbs (`Breadcrumbs`), Page head (`HeadPill`), Tab screen (`TabScreen`), Switch, check, radio (`Switch`), Check with its text (`Checkbox`) y Full-width row and its dots (`PageDots`). Las demás no tienen; de esas veinte, aquí van sus clases.';
		expect(pieces).toContain(sentence);
		const named = [...sentence.matchAll(/\(`(\w+)`\)/g)].map((found) => found[1]);
		expect(named.length).toBe(19);
		expect(componentSources(root).map(({ name }) => name)).toEqual(expect.arrayContaining(named.map((name) => `${name}.svelte`)));
		const rows = pieces.split('\n').filter((line) => line.startsWith('|')).map((line) => line.split('|')[1].trim());
		for (const piece of sentence.split(': ').slice(1).join(': ').split(' (`').slice(0, -1).map((part) => part.replace(/^.*`\)(, | y )/, ''))) expect(rows, piece).toContain(piece);
	});

	it('draws every class of the table in one of those places', () => {
		const read = (folder: string): string => readdirSync(join(root, folder), { withFileTypes: true, recursive: true }).filter((one) => one.isFile()).map((one) => readFileSync(join(one.parentPath, one.name), 'utf8')).join('\n');
		const drawn = read('tests/playground/manual') + read('tests/playground/pieces') + readFileSync(join(root, 'tests/browser/fixtures/ManualScreen.svelte'), 'utf8');
		const classes = pieces.split('\n').filter((line) => line.startsWith('|')).flatMap((line) => [...line.matchAll(/`(t-[\w-]+)`/g)].map((found) => found[1]));
		expect(classes.length).toBeGreaterThan(50);
		expect(classes.filter((name) => !new RegExp(`(?<![\\w-])${name}(?![\\w-])`).test(drawn))).toEqual([]);
	});
});

describe('The README of tests/browser says where the tests of a component live', () => {
	const tests = section(readFileSync(join(root, 'tests/browser/README.md'), 'utf8'), 'Tests');

	it('in the tests/ folder of the component, or of shared', () => {
		expect(tests).toContain('`components/<Nombre>/tests/`');
		expect(tests).toContain('`components/shared/tests/`');
		expect(tests).not.toContain('viven junto a cada archivo');
	});
});

describe('The README of tests/guard says Telar does not publish a change that breaks without announcing it', () => {
	const text = readFileSync(join(root, 'tests/guard/README.md'), 'utf8');

	it('names what is compared, with what and where the announcement goes', () => {
		expect(text).toContain('Telar no publica un cambio que rompe sin anunciarlo');
		expect(text).toContain('`tests/guard/api.test.ts` compara lo público de `develop` con el último tag');
		expect(text).toContain('lista Breaking del `CHANGELOG.md`');
		expect(text).toContain('sin haber estado antes en Deprecated');
		expect(text).toContain('`git fetch --tags`');
	});
});

describe('The README of tests/guard says a public name is deprecated for one version before it is removed', () => {
	const text = readFileSync(join(root, 'tests/guard/README.md'), 'utf8');

	it('says how a prop, a class and a token keep working, and what warns', () => {
		expect(text).toContain('Un nombre público se depreca en una versión y se quita en la siguiente');
		expect(text).toContain('`deprecated({ component, name, replacement, removedIn })` de `components/shared/deprecated.ts`');
		expect(text).toContain('avisa una sola vez en consola, solo en desarrollo');
		expect(text).toContain('en producción no avisa');
		expect(text).toContain('`styles/deprecated.json`');
		expect(text).toContain('`tokens/deprecated.json`');
		expect(text).toContain('`--old:var(--new)`');
		expect(text).toContain('`tests/guard/deprecation.test.ts` falla');
	});
});

describe('The README of check says where a product reads what a version changes', () => {
	const text = readFileSync(join(root, 'check/README.md'), 'utf8');
	const guard = readFileSync(join(root, 'tests/guard/README.md'), 'utf8');

	it('names the changelog, the page of the manual and what each change says', () => {
		expect(text).toContain('Qué cambia en cada versión está en `CHANGELOG.md` y en la página Changes del manual');
		expect(text).toContain('`Antes:`, `Después:` y `Revisa:`');
		expect(guard).toContain('`tests/guard/changelog.test.ts`');
	});
});


describe('The README of check says how a product checks its code before it upgrades', () => {
	const text = section(readFileSync(join(root, 'check/README.md'), 'utf8'), 'Check before you upgrade');

	it('says how to run telar-check, with the new version installed', () => {
		expect(text).toContain('npx telar-check src tests');
		expect(text).toContain('versión nueva');
		expect(text).toContain('no cambia ningún archivo');
	});

	it('says what each exit code means', () => {
		for (const code of ['`0`', '`1`', '`2`']) expect(text, code).toContain(code);
	});

	it('says what it does not see', () => {
		for (const limit of ['{...props}', '`t-btn--${variant}`', 'componente propio']) expect(text, limit).toContain(limit);
	});
});

describe('The README of testing says how a product tests its screens with @deducoder/telar/testing', () => {
	const text = () => section(readFileSync(join(root, 'testing/README.md'), 'utf8'), 'Test your product');

	it('says what a product tests and what it leaves to Telar', () => {
		for (const one of ['su lógica', 'sus textos', 'una prueba de humo por pantalla', 'colores', 'medidas', 'movimiento']) expect(text(), one).toContain(one);
	});

	it('counts @deducoder/telar/testing among what the package publishes', () => {
		const readme = readFileSync(join(root, 'check/README.md'), 'utf8');
		expect(readme.split('\n').find((line) => line.startsWith('El paquete publica solo'))).toMatch(/siete entradas.*`@deducoder\/telar\/page-change.js`.*`@deducoder\/telar\/testing`/);
	});

	it('shows the import and names every helper', () => {
		expect(text()).toContain("from '@deducoder/telar/testing'");
		for (const one of ['sheet(', 'toast(', 'menu(', 'actionSheet(', 'tabBar(']) expect(text(), one).toContain(`\`${one}`);
	});
});
