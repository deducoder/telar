import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { componentSources, components as componentsOf } from './components';
import { declaredProps } from './components-readme';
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

describe('README says how a piece is created or edited', () => {
	const text = section(readme(), 'How to create or edit a piece');

	function readme(): string {
		return readFileSync(join(root, 'README.md'), 'utf8');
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

describe('README says where a layer focuses a field', () => {
	const readme = readFileSync(join(root, 'README.md'), 'utf8');

	it('says it is where the panel ends, for Safari of an iPhone that scrolls to a field focused below the screen', () => {
		expect(readme).toContain('Un campo de texto lo enfoca con el panel en su lugar final y sin desplazar la pantalla, aunque la hoja todavía venga subiendo');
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

describe('README says how a product installs and uses Telar', () => {
	const readme = readFileSync(join(root, 'README.md'), 'utf8');
	const install = section(readme, 'Install');
	const usage = section(readme, 'Use');

	it('installs by Git tag with the read-only deploy key and its GitHub Actions secret', () => {
		expect(install).toMatch(/git\+ssh:\/\/git@github\.com\/deducoder\/telar\.git#v\d+\.\d+\.\d+/);
		expect(install).toMatch(/deploy key de solo lectura/i);
		expect(install).toMatch(/secret de GitHub Actions/i);
		expect(install).toMatch(/TELAR_DEPLOY_KEY/);
	});

	it('shows the install of the tag that is current and how a CI loads the deploy key before npm ci', () => {
		expect(install).toContain('telar.git#v0.14.0');
		expect(install).toMatch(/webfactory\/ssh-agent@/);
		expect(install).toContain('ssh-private-key: ${{ secrets.TELAR_DEPLOY_KEY }}');
		const workflow = install.slice(install.indexOf('webfactory/ssh-agent@'));
		expect(workflow.indexOf('ssh-private-key')).toBeLessThan(workflow.indexOf('npm ci'));
	});

	it('says how to load the key by hand with ssh-agent when the action is not used', () => {
		expect(install).toMatch(/ssh-agent -s/);
		expect(install).toMatch(/ssh-add/);
		expect(install).toMatch(/github\.com/);
	});

	it('says the deploy key is read-only and one key reads the repository for every product', () => {
		expect(install).toMatch(/solo lectura/i);
		expect(install).toMatch(/llave privada/i);
	});

	it('says how to load tokens.css, telar.css and the fonts of the pairs in use', () => {
		expect(usage).toMatch(/telar\/tokens\.css/);
		expect(usage).toMatch(/telar\/telar\.css/);
		expect(usage).toMatch(/fuentes de los pares que usa/i);
		expect(usage).toMatch(/solo nombra las familias/i);
	});

	it('says how to set data-accent, data-type and data-theme and what happens without them', () => {
		for (const attr of ['data-accent', 'data-type', 'data-theme']) expect(usage).toContain(attr);
		expect(usage).toMatch(/sin `data-accent`[^.]*Añil/i);
		expect(usage).toMatch(/sin `data-type`[^.]*Sobria/i);
		// Without it a .telar takes the mode of the nearest ancestor and, with none, follows the system
		expect(usage).toMatch(/sin `data-theme`[^\n]*ancestro[^\n]*prefers-color-scheme/i);
	});

	it('lists every accent and every type pair that tokens.css defines', () => {
		const css = readFileSync(join(root, 'dist/tokens.css'), 'utf8');
		const accents = [...css.matchAll(/^\.telar\[data-accent="([^"]+)"\]\{/gm)].map((m) => m[1]);
		const pairs = [...css.matchAll(/^\.telar\[data-type="([^"]+)"\]\{/gm)].map((m) => m[1]);
		expect(accents.length).toBeGreaterThan(0);
		expect(pairs.length).toBeGreaterThan(0);
		for (const id of [...accents, ...pairs]) expect(usage).toContain(`\`${id}\``);
	});

	it('says the accent applies to the whole product and the pair only to its content', () => {
		expect(usage).toMatch(/acento[^.]*todo el producto/i);
		expect(usage).toMatch(/par tipográfico[^.]*solo[^.]*contenido/i);
	});
});

describe('README says how to set the mode before the first paint', () => {
	const readme = readFileSync(join(root, 'README.md'), 'utf8');
	const usage = section(readme, 'Use');

	it('says how to include theme-boot.js in the head, before the style sheets', () => {
		expect(usage).toMatch(/telar\/theme-boot\.js/);
		expect(usage).toMatch(/<script [^>]*data-storage-key="/);
		expect(usage).toMatch(/<head>[\s\S]*theme-boot[\s\S]*<link/);
	});

	it('says its storage key has to be the one of Theme and that it sets data-theme on html only for light or dark', () => {
		expect(usage).toMatch(/storageKey[^\n]*Theme|Theme[^\n]*storageKey/);
		expect(usage).toMatch(/`<html>`/);
		expect(usage).toMatch(/claro u oscuro/i);
	});
});

describe('README names the files of the package where they are', () => {
	const readme = readFileSync(join(root, 'README.md'), 'utf8');

	it('has every file it tells a product to copy from node_modules/telar', () => {
		const paths = [...readme.matchAll(/node_modules\/telar\/([\w./-]+\w)/g)].map((found) => found[1]);
		expect(paths.length).toBeGreaterThanOrEqual(2);
		expect(paths.filter((path) => !existsSync(join(root, path)))).toEqual([]);
	});
});

describe('README says how to import each component and which texts the product passes', () => {
	const readme = readFileSync(join(root, 'README.md'), 'utf8');
	const components = section(readme, 'Components');
	const files = new Map(componentsOf(root).map(({ name, path }) => [name, path]));
	const names = [...files.keys()].sort();

	/** The props of a component that the product has to pass: the ones with no `?`, children aside. */
	function requiredProps(name: string): string[] {
		const source = readFileSync(join(root, 'components', files.get(name)!), 'utf8');
		return declaredProps(source)
			.filter((prop) => !prop.optional && prop.name !== 'children')
			.map((prop) => prop.name);
	}

	/** The text of one component: from its `### Name` to the next heading. */
	function entry(name: string): string {
		const start = components.indexOf(`\n### ${name}\n`);
		if (start === -1) return '';
		const rest = components.slice(start + name.length + 6);
		const end = rest.search(/\n##+ /);
		return end === -1 ? rest : rest.slice(0, end);
	}

	it('has its own section', () => {
		expect(components).not.toBe('');
	});

	it('has an entry for every component of the package', () => {
		expect(names.length).toBeGreaterThan(0);
		for (const name of names) expect(entry(name), name).not.toBe('');
	});

	it('shows how to import each one by the public path of the package', () => {
		for (const name of names) expect(entry(name), name).toContain(`import ${name} from "telar/components/${name}.svelte";`);
	});

	it('names every prop that the product has to pass to each one', () => {
		for (const name of names) for (const prop of requiredProps(name)) expect(entry(name), `${name}.${prop}`).toContain(`\`${prop}\``);
	});

	it('says that what is read comes from the product, and names the only components that bring a text by default', () => {
		expect(components).not.toMatch(/ningún componente trae texto propio/i);
		expect(components).toContain('Lo que se lee llega del producto por una prop o un snippet');
		expect(components).toContain('Solo diez traen algún texto por omisión, en español, que el producto puede cambiar: `Choice` (`placeholder`, `count`, `doneLabel` y `closeLabel`), `CopyButton` (`copiedLabel` y `errorLabel`), `DatePicker` (`placeholder`, `refusedText`, `clearLabel`, `yearsLabel`, `prevLabel` y `nextLabel`), `Field` (`clearLabel`, `showLabel` y `hideLabel`), `RangeField` (los de `DatePicker` y `TimePicker`), `Sheet` (`backLabel`, `discardTitle`, `discardMessage`, `discardLabel` y `keepLabel`), `Scanner` (`label`), `Stepper` (`removeLabel`), `Steps` (`statusLabels`, `heldLabel` y `countLabel`) y `TimePicker` (`placeholder`, `clearLabel`, `hourLabel`, `minuteLabel` y lo que dice de una hora que no toma, que cambia con `invalidText`).');
	});

	it('explains the CodeBlock: its tabs, its syntax tokens, the copy of the chosen tab and the 2 s of "Copiado"', () => {
		const block = entry('CodeBlock');
		expect(block).toContain('`svelte`');
		expect(block).toContain('`html`');
		expect(block).toMatch(/pestañas Svelte y HTML/);
		expect(block).toContain('`--code-keyword`, `--code-tag`, `--code-attr` y `--code-string`');
		expect(block).toMatch(/nunca se cortan ni se parten/);
		expect(block).toMatch(/código de la pestaña elegida/);
		expect(block).toMatch(/por 2 s/);
		expect(block).toContain('`compact`');
		expect(block).toMatch(/en el teléfono conserva ese tamaño: el bloque lleva `text-size-adjust: 100%`/);
	});

	it('says the CSS-only pieces are used with their t-* classes and have no component', () => {
		expect(components).toMatch(/solo CSS/i);
		expect(components).toMatch(/clases `t-\*`/);
		expect(components).toMatch(/no tienen componente/i);
	});

	it('names only classes that telar.css has in the CSS-only pieces', () => {
		const pieces: string[] = Object.keys(JSON.parse(readFileSync(join(root, 'styles', 'pieces.json'), 'utf8')));
		const cssOnly = section(readme, 'CSS-only pieces');
		const classes = [...cssOnly.matchAll(/`(t-[a-z0-9_-]*[a-z0-9])`/g)].map((match) => match[1]);
		expect(classes.length).toBeGreaterThan(0);
		for (const name of classes) expect(pieces, name).toContain(name);
	});

	it('explains the small Stepper removal with the place it leaves, and a Toast that only confirms in 4 s', () => {
		expect(entry('Stepper')).toMatch(/onremove/);
		expect(entry('Stepper')).toMatch(/RemovedPlace/);
		expect(entry('Toast')).toMatch(/4 s, siempre/);
		expect(entry('Toast')).toMatch(/no lleva acción/);
		expect(entry('Toast')).not.toMatch(/undoLabel|onundo|6 s/);
	});

	it('explains the Toast gestures of the phone: hold, drag up, dismiss and reduced motion', () => {
		const toast = entry('Toast');
		expect(toast).toMatch(/mantener presionado/i);
		expect(toast).toMatch(/is-held/);
		expect(toast).toMatch(/2 s/);
		expect(toast).toMatch(/8 px/);
		expect(toast).toMatch(/un tercio/);
		expect(toast).toMatch(/32 px/);
		expect(toast).toMatch(/0\.5 px\/ms/);
		expect(toast).toMatch(/--spring/);
		expect(toast).toMatch(/--motion-exit/);
		expect(toast).toMatch(/sube 8 más y se desvanece acelerando, en `--motion-base` con `--ease-in`/);
		expect(toast).toMatch(/no se encoge, ni su texto: solo se aclara/);
		expect(toast).toMatch(/Quitarlo con el gesto llama a `ondismiss`/);
		expect(toast).toMatch(/movimiento reducido/i);
	});

	it('says the components need Svelte 5', () => {
		expect(readme).toMatch(/Svelte 5/);
	});
});

describe('README says how to run only the browser tests', () => {
	const readme = readFileSync(join(root, 'README.md'), 'utf8');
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

describe('README lists the scenarios to review on the iPhone before a release', () => {
	const readme = readFileSync(join(root, 'README.md'), 'utf8');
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

describe('README says when the captures are compared', () => {
	const captures = section(readFileSync(join(root, 'README.md'), 'utf8'), 'Capturas');

	it('says the Visual workflow is launched by hand on develop before each release, which does not go on when it fails', () => {
		expect(captures).toMatch(/a mano el workflow `Visual`/);
		expect(captures).toMatch(/sobre `develop`, antes de cada release/);
		expect(captures).toMatch(/Si falla, el release no sigue/);
		expect(captures).toContain('gh workflow run Visual --ref develop');
		expect(captures).not.toMatch(/en cada push a `develop`/i);
	});
});

describe('README says how to open the playground and the harness on a phone', () => {
	const readme = readFileSync(join(root, 'README.md'), 'utf8');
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

describe('README says when the first control of a layer shows its focus ring', () => {
	const readme = readFileSync(join(root, 'README.md'), 'utf8');

	it('says it is focused with no ring after a finger or a mouse, and the ring appears with a key', () => {
		expect(readme).toMatch(/sin el anillo de foco/i);
		expect(readme).toMatch(/con el dedo o el mouse/i);
		expect(readme).toMatch(/primera tecla/i);
	});
});

describe('README says how Disclosure folds', () => {
	const readme = readFileSync(join(root, 'README.md'), 'utf8');
	const start = readme.indexOf('### Disclosure');
	const text = readme.slice(start, readme.indexOf('\n### ', start + 5));

	it('reveals the body with a clip and slides its following siblings with transform, opening in 200 ms and closing faster', () => {
		expect(text).toMatch(/sin animar alto, margen ni rejilla/);
		expect(text).toMatch(/recorte/);
		expect(text).toMatch(/hermanos siguientes/);
		expect(text).toMatch(/`transform`/);
		expect(text).toMatch(/se abre en 200 ms con `--ease-out` y lo que guarda llega entero cuando el borde ya pasó/);
		expect(text).toMatch(/se cierra más rápido, en 150 ms con `--ease-in`/);
	});

	it('says what is outside its container jumps and what reduced motion does', () => {
		expect(text).toMatch(/fuera de ese contenedor[^.]*de golpe/);
		expect(text).toMatch(/prefers-reduced-motion[^.]*120 ms/);
	});
});

describe('README says how a sheet ends and where the actions of its item go', () => {
	const readme = readFileSync(join(root, 'README.md'), 'utf8');
	const start = readme.indexOf('\n### Sheet\n');
	const sheet = readme.slice(start, readme.indexOf('\n### SidePanel\n'));

	it('names doneLabel as the text of the check, with no fixed action and the migration from action and headerEnd', () => {
		expect(sheet).toContain('`doneLabel`');
		expect(sheet).toContain('t-iconbtn--primary');
		expect(sheet).toContain('ninguna fija abajo');
		expect(sheet).toContain('`action` y `headerEnd` ya no existen');
	});

	it('says that the head has at most one button on the right, never a menu, and that the section has its check', () => {
		expect(sheet).toContain('a lo más un botón a la derecha, nunca un menú');
		expect(sheet).toContain('Su check lo nombra el producto con `doneLabel`');
	});

	it('says that the row opens the item, its menu has the rest, Eliminar is confirmed and Agregar goes at the end of the list', () => {
		expect(sheet).toContain('`t-row t-row--open`');
		expect(sheet).toContain('`ActionSheet`');
		expect(sheet).toContain('`Dialog` con `destructive`');
		expect(sheet).toContain('agregar otro va al final de la lista');
		expect(sheet).toContain('`ItemRows`');
	});
});

describe('README says how the wide photo card works', () => {
	const readme = readFileSync(join(root, 'README.md'), 'utf8');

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

describe('README says how the featured photo card works', () => {
	const readme = readFileSync(join(root, 'README.md'), 'utf8');

	it('names its class, its width, its photo, its lines and the foot of the grid', () => {
		expect(readme).toContain('`t-card--feature`');
		expect(readme).toContain('mide una vez y media la de la rejilla');
		expect(readme).toContain('foto 1:1, nombre hasta en dos renglones y descripción hasta en dos');
		expect(readme).toContain('el pie de la cuadrícula');
	});
});

describe('README says how the featured row works', () => {
	const readme = readFileSync(join(root, 'README.md'), 'utf8');
	const start = readme.indexOf('\n### CardRow\n');
	const text = readme.slice(start, readme.indexOf('\n### ', start + 5));

	it('names its class, its cards and its label', () => {
		expect(text).toContain('`t-cardrow`');
		expect(text).toContain('t-card--feature');
		expect(text).toContain('`label`');
	});

	it('says it is for 2 to 6 items and that the component does not enforce it', () => {
		expect(text).toContain('Es para 2 a 6 elementos');
		expect(text).toContain('el componente no los cuenta ni los limita');
	});

	it('says it stops at each card, 16 from the edge, and that it never advances by itself', () => {
		expect(text).toContain('se detiene en cada tarjeta, alineada al inicio, a 16 del borde');
		expect(text).toContain('Ninguna fila avanza sola');
	});

	it('says it runs to the edge of the screen, the next card peeks and there is no scrollbar', () => {
		expect(text).toContain('Llega hasta el borde de la pantalla');
		expect(text).toContain('la tarjeta siguiente se asoma');
		expect(text).toContain('no se ve la barra de desplazamiento');
	});
});

describe('README says where the decisions of the detail sheet go', () => {
	const readme = readFileSync(join(root, 'README.md'), 'utf8');
	const start = readme.indexOf('\n### SidePanel\n');
	const panel = readme.slice(start, readme.indexOf('\n### ', start + 5));

	it('puts the actions at the end of the content, in two columns or full width, scrolling with it and never fixed', () => {
		expect(panel).toContain('`actions` cierra el contenido de la hoja');
		expect(panel).toContain('las acciones son el par de decisiones (`t-decide`): dos van en dos columnas iguales, la secundaria a la izquierda y la principal a la derecha, y si alguna etiqueta no cabe en media fila se apilan a todo el ancho con la principal arriba');
		expect(panel).toContain('una sola va a todo el ancho');
		expect(panel).toContain('nunca fijo abajo');
	});

	it('says the head has close, title and time, at most the view mode at the right, no check and no menu, and the options live in the card', () => {
		expect(panel).toContain('cerrar a la izquierda, el título y la hora al centro');
		expect(panel).toContain('en tableta (600 o más) el modo de vista (`open_in_full`');
		expect(panel).toContain('en el teléfono nada; no lleva check ni menú');
		expect(panel).toContain('solo el panel de escritorio conserva su botón de opciones');
		expect(readme).not.toContain('La hoja de `SidePanel` en el teléfono conserva su cabecera');
	});

	it('says that while a decision is busy the detail does not close and the product keeps the other decision still', () => {
		expect(panel).toContain('Con `busy` (una decisión está corriendo) el detalle no se cierra');
		expect(panel).toContain('ni ella, ni Escape, ni el velo, ni deslizar hacia abajo cierran');
		expect(panel).toContain('deja sin responder la otra decisión');
	});

	it('names the DetailSheet scenario and leaves leaving the column and the toast to the product', () => {
		expect(panel).toContain('El escenario `DetailSheet` muestra la composición completa de una lista');
		expect(panel).toContain('es del producto, no de `SidePanel`');
	});

	it('declares as a breaking change that onoptions is not called below 1024 and says how to migrate', () => {
		expect(panel).toContain('**Cambio incompatible:** `onoptions` ya no se llama por debajo de 1024');
		expect(panel).toContain('las opciones de un elemento se abren desde el menú de su tarjeta o fila');
		expect(panel).toContain('en la hoja de teléfono y tableta no hay botón de opciones');
	});
});

describe('README says in which language the controls of the manual are', () => {
	const readme = readFileSync(join(root, 'README.md'), 'utf8');

	it('says they are in Spanish, as in the canvas, unlike the rest of the playground', () => {
		expect(readme).toMatch(/Los controles del manual \(Menú, Buscar, el tema y la marca "Documentación"\) van en español, como en el canvas/);
	});
});

describe('README says how each page of the manual ends', () => {
	const readme = readFileSync(join(root, 'README.md'), 'utf8');

	it('says every page ends with the content footer, with what Telar is and its main links, and the screens of an example do not', () => {
		expect(readme).toContain('Cada página del manual termina con un pie hecho con el Content footer de Telar (`t-foot`, página Footer del manual');
		expect(readme).toContain('al repositorio (https://github.com/deducoder/telar), a sus versiones publicadas (`/releases`) y a la página Start del manual');
		expect(readme).toContain('`?screen=`, `?piece=`, `?scenario=` y `?fixture=` no lo llevan');
	});

	it('says its wide form goes by the width of the footer and not of the window', () => {
		expect(readme).toContain('toma la forma de escritorio (`t-foot--wide`) cuando el pie mide 760 o más: decide su ancho y no el de la ventana');
	});
});

describe('README says how the search of the manual is built', () => {
	const readme = readFileSync(join(root, 'README.md'), 'utf8');

	it('says it is the command palette a product gets, and that it also finds sections and offers actions', () => {
		expect(readme).toContain('Es la paleta de comandos que recibe un producto, `CommandPalette` (ver su sección)');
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

describe('README says the color pages of the manual read the tokens', () => {
	const text = readFileSync(join(root, 'README.md'), 'utf8');

	it('says the values come from tokens.json and that the contrast of a role is computed and checked against 4.5:1', () => {
		expect(text).toContain('Las páginas de color (Brand palette, UI neutrals, Color roles y Accent palette) leen `tokens/tokens.json` al construir el manual');
		expect(text).toContain('sin copiar ningún valor a mano: un cambio de token se ve en la página');
		expect(text).toContain('dicen si cumple 4.5:1 (3:1 para el borde de control, `line-strong`)');
	});
});

describe('README says each component page of the manual is one board of the canvas', () => {
	const text = readFileSync(join(root, 'README.md'), 'utf8');

	it('says there is a page per board, written in docs/<board>.ts with an example file for each demo', () => {
		expect(text).toContain('Cada tablero de componentes del canvas (01 Buttons a 09b Detail sheet, y 10 Docs, el marco del manual, por su pieza On this page) tiene su página en `components/`, y la lista está en `tests/playground/manual/components.ts`');
		expect(text).toContain('La página de un tablero se escribe en `tests/playground/manual/docs/<tablero>.ts`');
		expect(text).toContain('cada ejemplo es un archivo `docs/<tablero>/<ejemplo>.svelte`, que es el código que un producto pega tal cual');
		expect(text).toContain('La página termina con Which one y Rules cuando el tablero los tiene');
	});

	it('says there are also pages the canvas does not draw, listed apart', () => {
		expect(text).toContain('Además hay veintidós páginas que el canvas no dibuja aparte, Command palette, Copy button, Field, DatePicker, TimePicker, RangeField, Autocomplete, Figures, Badges, QR code, Menus, Dialog, Tab screen, Steps, Tabs, Progress, Meter, Pagination, Breadcrumbs, Choice, Checkbox y Switch (`offCanvas`, en el mismo archivo)');
		expect(text).not.toContain('sumar un tablero al canvas es sumarlo ahí');
		expect(offCanvas.map((one) => one.board)).toEqual(['Command palette', 'Copy button', 'Field', 'DatePicker', 'TimePicker', 'RangeField', 'Autocomplete', 'Figures', 'Badges', 'QR code', 'Menus', 'Dialog', 'Tab screen', 'Steps', 'Tabs', 'Progress', 'Meter', 'Pagination', 'Breadcrumbs', 'Choice', 'Checkbox', 'Switch']);
	});

	it('says each example has its code block, with the Svelte of its file and the HTML from what it draws', () => {
		expect(text).toContain('una barra con "Ver código" / "Ocultar código"');
		expect(text).toContain('el Svelte es el archivo del ejemplo y el HTML es lo que dibuja en ese momento');
		expect(text).toContain('solo se ofrece cuando el Svelte lleva script');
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

describe('README says every page of the manual has its On this page, made of the headings of the page', () => {
	const text = readFileSync(join(root, 'README.md'), 'utf8');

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

describe('README says how the rule pages of the manual draw their examples', () => {
	const text = readFileSync(join(root, 'README.md'), 'utf8');

	it('says each example is drawn once, in the theme in use, and that a screen keeps the proportions of its device', () => {
		expect(text).toContain('Cada ejemplo de una página del manual aparece una sola vez, en el tema en uso, dentro de un marco que lo delimita y sin el nombre del tema encima');
		expect(text).toContain('Cambia con el botón de tema, también las pantallas que van dentro de un iframe, y sin sumar pasos al historial');
		expect(text).toContain('La excepción a esa regla son las comparaciones de color: UI neutrals, Color roles y Accent palette ponen claro y oscuro lado a lado');
		expect(text).toContain('Accent palette deja además probar un acento en un botón, un elemento elegido y un enlace, en los dos modos; la elección solo cambia esa muestra');
		expect(text).not.toContain('solo las tablas de color muestran los valores de ambos');
		expect(text).toContain('Los ejemplos reciben el tema del marco de la página (`useTheme`, de `theme.svelte.ts`)');
		expect(text).not.toContain('dibujan cada ejemplo dos veces');
		expect(text).toContain('Una pantalla de ejemplo es un fixture (`ManualScreen` para el teléfono de 390 × 844, `ManualDesktop` para 1440 × 900, 1024 × 768 y 768 × 1024) dentro de un iframe del tamaño del dispositivo');
		expect(text).toContain('nunca se estira ni se recorta');
	});
});

describe('README says a page of the manual loads in its theme', () => {
	it('names where the background is painted before the manual runs, and in which order the theme is picked', () => {
		expect(readFileSync(new URL('../../README.md', import.meta.url), 'utf8')).toContain('un script en el `<head>` de `tests/browser/index.html` ya pinta el fondo del tema en que abrirá (el de `?theme=`, si no el guardado en el dispositivo y si no el del sistema)');
	});
});

describe('README says the foundations pages of the manual read the tokens', () => {
	const text = readFileSync(join(root, 'README.md'), 'utf8');

	it('says Typography, Type scale, Space, Layout, Radius and Motion show each token with a live example in the theme in use, and what Motion does with reduced motion', () => {
		expect(text).toContain('Las páginas de Typography, Type scale, Space, Layout, Radius y Motion leen también `tokens/tokens.json` al construir el manual');
		expect(text).toContain('y un ejemplo hecho con él, en el tema en uso; un cambio de token cambia el ejemplo');
		expect(text).toContain('con movimiento reducido, no se desplazan, duran 120 ms y no rebotan');
	});
});

describe('README says from which width the SideNav folds and opens', () => {
	const text = readFileSync(join(root, 'README.md'), 'utf8');

	it('says it is measured just before the change and not at mount, for a screen Safari mounts before its styles apply', () => {
		expect(text).toContain('El ancho que tenía se mide justo antes de cambiar y no al montar, porque Safari puede montar la pantalla antes de aplicar sus estilos.');
	});
});

describe('README says how the menu of the manual is made', () => {
	const readme = readFileSync(join(root, 'README.md'), 'utf8');

	it('says each page names its family, where the families are listed and which they are', () => {
		expect(readme).toContain('exporta `page` con su `title`, su `group` (Start, Foundations o Components), su `family` y su `order` (su lugar en la familia; Start no lleva familia)');
		expect(readme).toContain('Las familias y su orden están en un solo lugar, `families` de `tests/playground/manual/routes.ts`');
		expect(readme).toContain('en Foundations, Color, Tipografía, Forma y movimiento, Pantallas y accesibilidad, y Contrato; en Components, Acciones y entrada, Contenido, Avisos, Superficies, Navegación y Estructura');
	});

	it('says the two sections fold, one open at a time, and how the menu opens', () => {
		expect(readme).toContain('Start es un enlace suelto arriba de dos secciones plegables, Foundations y Components, cada una con su número de páginas');
		expect(readme).toContain('Al abrir el menú está abierta solo la sección de la página actual (Foundations en Start), y hay a lo más una abierta: abrir una cierra la otra, y tocar la abierta la cierra');
		expect(readme).toContain('Es la lista de contenido de Telar (`Contents`, con la pieza `t-contents`), sin caja');
	});

	it('says both headers stay in view', () => {
		expect(readme).toContain('Los dos encabezados siguen a la vista en cualquier posición del menú: Foundations se pega arriba y Components, debajo de él, y mientras no se llega a su lugar se queda al fondo');
		expect(readme).toContain('en el escritorio va en una columna de 272 que se desplaza sola y deja sus 8 de la derecha a la barra de desplazamiento');
		expect(readme).toContain('cada uno se pinta con el fondo de la página (`surface`) a todo el ancho de la lista');
	});
});

describe('README says how a product uses the bar with progress of OnThisPage', () => {
	const section = readFileSync(join(root, 'README.md'), 'utf8').split('### OnThisPage')[1].split(/\n##+ /)[0];

	it('says how the variant is chosen, the texts of the product it takes and what it shows and does', () => {
		for (const said of ['`progress`', '`where`', '`title`', '`position`', '`t-tocbar`', '`address={false}`']) expect(section, said).toContain(said);
		expect(section).not.toContain('`rail`');
		expect(section).toContain('la sección en pantalla, su posición entre el total (las subsecciones también cuentan) y un segmento de avance por sección');
		expect(section).toContain('La barra solo dice dónde va la página: no es un botón, no abre lista ni hoja y no lleva flechas; las secciones se eligen en el riel o en la fila');
		for (const gone of ['`previousLabel`', '`nextLabel`']) expect(section, gone).not.toContain(gone);
		expect(section).not.toContain('abre las secciones en una `Sheet`');
		expect(section).toContain('Con una sola sección muestra solo su nombre y sin secciones no se dibuja');
	});

	it('says its rules of use, and that the sections may scroll in a box of their own', () => {
		expect(section).toContain('Un nombre largo pasa a dos líneas y no se corta');
		expect(section).toContain('La barra no se queda fija por sí sola');
		expect(section).toContain('junto al riel, que es donde se eligen las secciones');
		expect(section).toContain('un contenedor con desplazamiento propio');
		expect(section).toContain('Sin `progress`, el riel y la fila se ven y funcionan igual');
	});
});

describe('README says when and how a product uses CommandPalette', () => {
	const section = readFileSync(join(root, 'README.md'), 'utf8').split('### CommandPalette')[1].split(/\n##+ /)[0];

	it('has its rules of use: one that answers to the keys, kept mounted, a button on a phone, its recents and its groups', () => {
		const rules = section.split('Reglas de uso:')[1] ?? '';
		for (const said of [/shortcut=\{false\}/, /puest[ao] aunque esté cerrada/, /botón/, /storageKey/, /kind/, /verbo/]) expect(rules).toMatch(said);
	});
});

describe('README sets every heading apart', () => {
	it('leaves a blank line before each one', () => {
		const lines = readFileSync(join(root, 'README.md'), 'utf8').split('\n');
		expect(lines.filter((line, at) => at > 0 && /^#{2,3} /.test(line) && lines[at - 1] !== '')).toEqual([]);
	});
});

describe('README describes the component texts and functions as they are', () => {
	const readme = readFileSync(join(root, 'README.md'), 'utf8');
	const components = section(readme, 'Components');

	it('ends a sheet of switches with no check, and saves only the fields of a mixed one with it', () => {
		expect(components).toContain('Una hoja hecha solo de switches no lleva `doneLabel`: no hay check');
		expect(components).toContain('el check de `doneLabel` guarda solo los campos');
		expect(components).not.toMatch(/no lleva `action`|`action` guarda/);
	});

	it('says which texts of EditableList, SortableLinks and TimeLeft are functions, and what each one receives', () => {
		expect(components).toContain('`announce` (una función que recibe la fila, su posición y el total y arma la frase que se lee tras moverla)');
		expect(components).toContain('`announce` (una función que recibe el elemento, su posición y el total y arma la frase que se lee tras moverlo, como "Elemento uno, posición 3 de 8")');
		expect(components).toContain('`label` (una función que recibe los minutos y arma el texto junto al reloj, por ejemplo "12 min")');
		expect(components).toContain('`announce`, opcional, otra función de los minutos que arma la frase que oyen los lectores de pantalla (por omisión, `label`)');
	});
});

describe('README lists the CSS-only pieces and points to the manual for their markup', () => {
	const readme = readFileSync(join(root, 'README.md'), 'utf8');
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
		expect(pieces).toContain('El marcado de cada pieza (qué elemento lleva cada clase y qué atributos de accesibilidad) está en el manual y en las galerías de su playground (ver "Playground"): los ejemplos y las pantallas del manual y `tests/playground/pieces/`.');
		expect(pieces).not.toContain('está en el canvas de Telar');
	});

	it('names the pieces of the table that also have a component, which exists', () => {
		expect(pieces).toContain('No tienen componente, salvo Button (`Button`), Add button (`AddButton`), Bottom action (`BottomAction`), Public page header (`PubHead`), Card with actions (`Card`), Overview card (`OverviewCard`), Figures (`Figures`), Meter (`Meter`) y Lower zone of a sheet (`Sheet`); de esas nueve, aquí van sus clases.');
		expect(pieces).not.toContain('contenedores: no tienen componente');
		expect(componentSources(root).map(({ name }) => name)).toEqual(expect.arrayContaining(['Button.svelte', 'AddButton.svelte', 'PubHead.svelte', 'Card.svelte', 'OverviewCard.svelte', 'Figures.svelte', 'Meter.svelte', 'Sheet.svelte']));
	});

	it('draws every class of the table in one of those places', () => {
		const read = (folder: string): string => readdirSync(join(root, folder), { withFileTypes: true, recursive: true }).filter((one) => one.isFile()).map((one) => readFileSync(join(one.parentPath, one.name), 'utf8')).join('\n');
		const drawn = read('tests/playground/manual') + read('tests/playground/pieces') + readFileSync(join(root, 'tests/browser/fixtures/ManualScreen.svelte'), 'utf8');
		const classes = pieces.split('\n').filter((line) => line.startsWith('|')).flatMap((line) => [...line.matchAll(/`(t-[\w-]+)`/g)].map((found) => found[1]));
		expect(classes.length).toBeGreaterThan(50);
		expect(classes.filter((name) => !new RegExp(`(?<![\\w-])${name}(?![\\w-])`).test(drawn))).toEqual([]);
	});
});

describe('README says where the tests of a component live', () => {
	const tests = section(readFileSync(join(root, 'README.md'), 'utf8'), 'Tests');

	it('in the tests/ folder of the component, or of shared', () => {
		expect(tests).toContain('`components/<Nombre>/tests/`');
		expect(tests).toContain('`components/shared/tests/`');
		expect(tests).not.toContain('viven junto a cada archivo');
	});
});

describe('README says Telar does not publish a change that breaks without announcing it', () => {
	const text = readFileSync(join(root, 'README.md'), 'utf8');

	it('names what is compared, with what and where the announcement goes', () => {
		expect(text).toContain('Telar no publica un cambio que rompe sin anunciarlo');
		expect(text).toContain('`tests/guard/api.test.ts` compara lo público de `develop` con el último tag');
		expect(text).toContain('lista Breaking del `CHANGELOG.md`');
		expect(text).toContain('sin haber estado antes en Deprecated');
		expect(text).toContain('`git fetch --tags`');
	});
});

describe('README says a public name is deprecated for one version before it is removed', () => {
	const text = readFileSync(join(root, 'README.md'), 'utf8');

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

describe('README says where a product reads what a version changes', () => {
	const text = readFileSync(join(root, 'README.md'), 'utf8');

	it('names the changelog, the page of the manual and what each change says', () => {
		expect(text).toContain('Qué cambia en cada versión está en `CHANGELOG.md` y en la página Changes del manual');
		expect(text).toContain('`Antes:`, `Después:` y `Revisa:`');
		expect(text).toContain('`tests/guard/changelog.test.ts`');
	});
});


describe('README says how a product checks its code before it upgrades', () => {
	const text = section(readFileSync(join(root, 'README.md'), 'utf8'), 'Check before you upgrade');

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

describe('README says how a product tests its screens with telar/testing', () => {
	const text = () => section(readFileSync(join(root, 'README.md'), 'utf8'), 'Test your product');

	it('says what a product tests and what it leaves to Telar', () => {
		for (const one of ['su lógica', 'sus textos', 'una prueba de humo por pantalla', 'colores', 'medidas', 'movimiento']) expect(text(), one).toContain(one);
	});

	it('counts telar/testing among what the package publishes', () => {
		const readme = readFileSync(join(root, 'README.md'), 'utf8');
		expect(readme.split('\n').find((line) => line.startsWith('El paquete publica solo'))).toMatch(/siete entradas.*`telar\/page-change.js`.*`telar\/testing`/);
	});

	it('shows the import and names every helper', () => {
		expect(text()).toContain("from 'telar/testing'");
		for (const one of ['sheet(', 'toast(', 'menu(', 'actionSheet(', 'tabBar(']) expect(text(), one).toContain(`\`${one}`);
	});
});

describe('the Sortable entry', () => {
	it('says the others make room for the row being dragged and it lands with the spring, with no line', () => {
		const text = readFileSync(new URL('../../README.md', import.meta.url), 'utf8');
		const entry = text.slice(text.indexOf('### Sortable\n'), text.indexOf('\n### ', text.indexOf('### Sortable\n') + 5));
		expect(entry).toMatch(/los demás elementos se recorren para abrirle espacio donde caerá/);
		expect(entry).toMatch(/llega a ese espacio con `--spring` en `--motion-slide`, también si se suelta en su mismo lugar/);
		expect(entry).toMatch(/Con movimiento reducido cambian de lugar sin deslizarse/);
		expect(entry).not.toMatch(/línea de acento/);
	});
});

describe('the busy button entry', () => {
	it('says the spin and the skeleton take their times from tokens and stand still with less motion', () => {
		const text = readFileSync(new URL('../../README.md', import.meta.url), 'utf8');
		expect(text).toMatch(/El `t-spin` da una vuelta en `--motion-spin` \(800 ms\) y el esqueleto `t-skel` late en `--motion-pulse` \(1600 ms\); con menos movimiento los dos quedan quietos/);
		expect(text).not.toMatch(/pulsa en opacidad/);
	});
});

describe('README says how a list of contents draws the name of a group and its pages', () => {
	const text = readFileSync(join(root, 'README.md'), 'utf8');

	it('says the name of a group is smaller with more air above, and its pages go one step further in than it', () => {
		expect(text).toContain('cada familia lleva su etiqueta (`t-contents-group`, 12/16, 500 y gris, con 16 arriba) dentro del nivel');
		expect(text).toContain('y sus páginas entran 12 más que ella, con la píldora de la abierta; un nivel sin etiqueta deja sus páginas donde estaban');
		expect(text).not.toContain('`t-contents-group`, 13 y gris');
	});
});

describe('README says a list of contents brings the open page into view', () => {
	const text = readFileSync(join(root, 'README.md'), 'utf8');

	it('says the open page is brought into view in the box the list scrolls in, and that the page itself never moves for it', () => {
		expect(text).toContain('La página abierta se trae a la vista en la caja en que se desplaza la lista');
		expect(text).toContain('una lista que pasa con la página nunca mueve la página');
	});

	it('says what a sheet of a phone brings into view stays above the bottom of the screen', () => {
		expect(text).toContain('lo que se trae a la vista dentro de ella queda sobre el borde de la pantalla');
	});
});
