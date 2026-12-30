<script module lang="ts">
	export const page = { title: 'Migration', group: 'Foundations', family: 'Contrato', order: 20 };
</script>

<script lang="ts">
	import log from '../../../../../CHANGELOG.md?raw';
	import Link from '../../../../../components/Link/Link.svelte';
	import ChangeLists from '../../ChangeLists.svelte';
	import { installCommand } from '../../install';
	import { changesBetween, parseChangelog } from '../../changelog';
	import FoundationPage from '../../foundations/FoundationPage.svelte';
	import See from '../../foundations/See.svelte';

	// Read from CHANGELOG.md when the manual is built. The two ends are fixed: this guide does not take what comes after v0.9.0
	const lists = changesBetween(parseChangelog(log).versions, '0.7.0', '0.9.0');
	const nothing = (title: string) => lists.find((list) => list.title === title)!.items[0].text === 'Nada.';

	const codes = [
		['0', 'no hay nada que cambiar.'],
		['1', 'hay usos que cambiar, así que un CI se detiene.'],
		['2', 'no pudo revisar: no se le dijo qué, una ruta no existe o un .svelte no se puede leer.']
	];

	const before = `await page.getByRole('button', { name: 'Editar' }).click();
await page.waitForTimeout(400);
await page.locator('.t-sheet-head button[type="submit"]').click();
await expect(page.locator('.t-sheet')).toHaveCount(0);
await expect(page.locator('.t-tabbar a[aria-current="page"]')).toHaveText('Inicio');`;

	const after = `import { sheet, tabBar } from '@deducoder/telar/testing';

await page.getByRole('button', { name: 'Editar' }).click();
const edit = sheet(page, 'Editar');
await edit.opened();
await edit.root.getByRole('button', { name: 'Guardar' }).click();
await edit.closed();
const tabs = tabBar(page, 'Secciones');
expect(await tabs.current()).toBe('Inicio');`;

	const upload = `<Upload
  round
  {image}
  {progress}
  {error}
  accept="image/*"
  maxBytes={5_000_000}
  hint="JPG o PNG, hasta 5 MB."
  emptyLabel="Agregar"
  editLabel="Cambiar"
  editAriaLabel="Cambiar foto"
  chooseAnotherLabel="Elegir otra"
  removeLabel="Quitar"
  progressLabel="Subiendo foto"
  rejectedText="Ese archivo no se acepta."
  onselect={(file) => send(file)}
  onremove={remove}
/>`;

	const fileUpload = `<script>
  let files = $state([{ name: 'foto.jpg', image: '/foto.jpg' }]);
</`+`script>

<FileUpload
  label="Foto de perfil"
  photo
  shape="round"
  maxBytes={5_000_000}
  hint="JPG o PNG, hasta 5 MB."
  bind:files
  onselect={([item]) => send(item)}
  onremove={remove}
/>`;

	// What a test reads of a piece and the helper that says it; the test of this page fails when a helper of `@deducoder/telar/testing` has no row
	const moves = [
		['sheet', 'La hoja: que se abrió y dejó de moverse, su botón de cerrar, el check de la que abren Choice y FileUpload, y que ya se fue.', 'sheet(page, title).opened(), close(), done(), closed()'],
		['toast', 'El toast: que se ve, su texto, su acción y que se fue.', 'toast(page).shown(), text(), action(), gone()'],
		['menu', 'El menú: abrirlo, tocar una opción y que cerró.', 'menu(page, trigger).open(), choose(label), closed()'],
		['tabBar', 'La barra de pestañas: cuál es la actual e ir a otra.', 'tabBar(page, label).current(), go(label)']
	];
</script>

<FoundationPage lede="Cómo pasar un producto de Telar v0.7.0 a v0.9.0 de una sola vez, sin revisar versión por versión.">
	<section data-check>
		<h2>Before upgrading</h2>
		<p><code>telar-check</code> llega con v0.9.0, así que primero instala la versión nueva en una rama de tu producto:</p>
		<pre><code>{installCommand('0.9.0')}</code></pre>
		<p>Antes de publicar esa rama, córrelo sobre tus carpetas de código y de pruebas:</p>
		<pre><code>npx telar-check src tests</code></pre>
		<p>Por cada uso dice el archivo, la línea, el nombre y qué usar en su lugar; no cambia ningún archivo. En este tramo no se quitó ni se deprecó nada: lo que puede listar en un producto de v0.7.0 son las piezas internas que usa y, si siguen ahí, usos de lo que se quitó antes. Una pieza interna no tiene reemplazo: se quita, y para las pruebas está Internal pieces in tests, más abajo. Termina con:</p>
		<ul>
			{#each codes as [code, when] (code)}
				<li data-code={code}><code>{code}</code> cuando {when}</li>
			{/each}
		</ul>
		<p>No ve las props que viajan en <code>{'{...props}'}</code>, los nombres que el código arma al vuelo ni las props que pasan por un componente propio que envuelve al de Telar. Como compara texto, un comentario que nombra una clase también aparece.</p>
	</section>

	<section data-changes>
		<h2>What changes</h2>
		<p>Lo de v0.8.0 y v0.9.0 junto, de lo más antiguo a lo más nuevo. Cada cambio dice cómo era, cómo es ahora y qué revisar o poner en su lugar.</p>
		{#if nothing('Breaking') && nothing('Deprecated')}
			<p data-nothing-gone>De v0.7.0 a v0.9.0 ningún nombre público se quitó, cambió de tipo ni se deprecó.</p>
		{/if}
		<ChangeLists {lists} />
	</section>

	<section data-moves>
		<h2>Internal pieces in tests</h2>
		<p>Una prueba que lee el interior de una pieza de Telar se rompe cuando esa pieza cambia por dentro. <code>@deducoder/telar/testing</code> trae ayudas de Playwright que encuentran la pieza por su nombre accesible y esperan a que deje de moverse, así que sobran las esperas fijas. Cómo se usan está en <Link inline href="?doc=foundations/testing">Testing</Link>.</p>
		<p>Antes, la prueba lee las clases de la pieza y espera un tiempo fijo:</p>
		<pre><code>{before}</code></pre>
		<p>Después, pregunta lo mismo a la ayuda de cada pieza:</p>
		<pre><code>{after}</code></pre>
		<ul class="tiles">
			{#each moves as [name, reads, call] (name)}
				<li data-helper={name}>
					<span>{reads}</span>
					<code>{call}</code>
				</li>
			{/each}
		</ul>
		<div data-without>
			<p>Las demás piezas no tienen ayuda, y las ayudas no sirven en pruebas de componente sin navegador. En esos casos:</p>
			<ul>
				<li>si la prueba busca algo tuyo, encuéntralo por su rol y nombre accesible, o por un <code>data-testid</code> que pongas en tu marcado;</li>
				<li>si revisa colores, medidas o movimiento de una pieza de Telar, bórrala: eso lo prueba Telar;</li>
				<li>si tu marcado o tu CSS usa una clase interna, cámbiala por una clase tuya o pide que Telar la publique. Cuáles son internas está en <Link inline href="?doc=foundations/public-api">Public API</Link>.</li>
			</ul>
		</div>
	</section>

	<section data-upload>
		<h2>From Upload to FileUpload</h2>
		<p><code>Upload</code> todavía funciona igual; hasta cuándo, lo dice <a class="t-link" href="?doc=changes">Changes</a>. Lo que hace una foto en su cuadro lo hace <code>FileUpload</code> con <code>photo</code>, que además lleva documentos y varios archivos. Cómo se ve está en <a class="t-link" href="?doc=components/file-upload">File upload</a>.</p>
		<p>Antes, el producto guarda la foto, su avance y su error por separado, y da cada texto:</p>
		<pre><code>{upload}</code></pre>
		<p>Después, todo va en la lista de archivos, y Telar trae los textos:</p>
		<pre><code>{fileUpload}</code></pre>
		<ul>
			<li><code>round</code> es <code>shape="round"</code>, y <code>large</code> se llama igual;</li>
			<li><code>image</code>, <code>progress</code> y <code>error</code> van en el archivo de <code>files</code>;</li>
			<li><code>onselect</code> recibe una lista, aunque sea de una sola foto;</li>
			<li><code>crop</code> ya no lleva textos: se cambian en <code>texts.crop</code>;</li>
			<li>con <code>name</code>, la foto también se puede quitar;</li>
			<li><code>href</code> no pasó: si cambiar la foto pide una página propia, pon ahí el <code>FileUpload</code> y un enlace en lugar de la carga.</li>
		</ul>
	</section>
	<See items={[{ what: 'Cómo se ve hoy cada estado de una pieza', path: 'foundations/states', where: 'States' }]} />
</FoundationPage>

<style>
	/* A long name in code can be wider than the page on a phone */
	section {
		min-width: 0;
		overflow-wrap: anywhere;
	}
	ul {
		margin: 0;
		padding-left: 20px;
	}
	pre {
		padding: 16px 20px;
		overflow-x: auto;
		border-radius: 16px;
		background: var(--surface-alt);
		font: 400 13px/22px var(--font-mono);
		overflow-wrap: normal;
	}
	/* The name of a helper with its methods can be wider than its tile on a phone */
	li {
		overflow-wrap: anywhere;
	}
</style>
