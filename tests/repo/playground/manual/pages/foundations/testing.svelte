<script module lang="ts">
	export const page = { title: 'Testing', group: 'Foundations', family: 'Contrato', order: 18 };
</script>

<script lang="ts">
	import { MediaQuery } from 'svelte/reactivity';
	import CodeBlock from '../../../../../../components/CodeBlock/CodeBlock.svelte';
	import FoundationPage from '../../foundations/FoundationPage.svelte';

	const narrow = new MediaQuery('max-width: 719px');

	const example = `import { sheet } from 'telar/testing';

test('edita un elemento', async ({ page }) => {
  await page.goto('/elementos');
  await page.getByRole('button', { name: 'Editar' }).click();
  const edit = sheet(page, 'Editar');
  await edit.opened();
  await edit.root.getByLabel('Nombre').fill('Ana');
  await edit.done();
  await edit.closed();
});`;

	// Each helper `telar/testing` exports; the test of this page fails when one is missing here
	const helpers = [
		['sheet', 'sheet(page, title?)', 'La hoja: espera a que esté quieta, la cierra, toca su check y espera a que se vaya.'],
		['fab', 'fab(page, label?)', 'El botón flotante: dice si está plegado, espera a que se pliegue o se extienda y lo toca.'],
		['toast', 'toast(page)', 'El toast: espera a que se vea, lee su texto, toca su acción y espera a que se vaya.'],
		['menu', 'menu(page, trigger)', 'El menú: lo abre, elige una opción por su texto y espera a que cierre.'],
		['actionSheet', 'actionSheet(page, trigger)', 'La hoja de acciones, igual que el menú: es una hoja en el teléfono y un menú desde 1024 px.'],
		['tabBar', 'tabBar(page, label)', 'La barra de pestañas: dice cuál es la actual y va a otra por su nombre.']
	];
</script>

<FoundationPage lede="Qué prueba un producto que usa Telar, qué ya prueba Telar y cómo usar sus piezas en una prueba sin leer su interior.">
	<section data-tests>
		<h2>What a product tests</h2>
		<p>Un producto prueba lo que es suyo:</p>
		<ul>
			<li>su lógica: qué pasa con los datos cuando alguien hace algo;</li>
			<li>sus textos;</li>
			<li>una prueba de humo por pantalla: que abre y que su tarea principal se puede terminar.</li>
		</ul>
	</section>

	<section data-leaves>
		<h2>What a product leaves to Telar</h2>
		<p>No prueba colores, medidas ni movimiento de las piezas de Telar. Eso lo prueba Telar, y puede cambiar de una versión a otra sin que cambie lo que el producto hace.</p>
	</section>

	<section>
		<h2>Testing helpers</h2>
		<p><code>telar/testing</code> trae ayudas para usar las piezas en pruebas de Playwright. Reciben la <code>page</code> de la prueba y encuentran cada pieza por su nombre accesible, que es un texto del producto. Si una pieza cambia por dentro, cambia su ayuda y no tu prueba.</p>
		<ul class="tiles">
			{#each helpers as [name, call, does] (name)}
				<li data-helper={name}>
					<code>{call}</code>
					<span>{does}</span>
				</li>
			{/each}
		</ul>
		<p>Cada espera de una ayuda dura hasta 5 segundos; <code>{'{ timeout }'}</code>, como último argumento, cambia ese límite, y con 0 no hay límite. Sin título, <code>sheet</code> toma la única hoja de la página: con más de una, dale el título. <code>root</code> es la pieza, para buscar dentro de ella tus textos y tus campos. Ninguna contesta el diálogo de descartar cambios de una hoja.</p>
		<CodeBlock svelte={example} file="elementos.spec.ts" kind="Prueba de Playwright" label="Código de elementos.spec.ts" copyLabel="Copiar código" copiedLabel="Copiado" compact={narrow.current} />
	</section>
</FoundationPage>

<style>
	ul {
		margin: 0;
		padding-left: 20px;
	}
	/* The name of a helper with its arguments can be wider than its tile on a phone */
	li {
		overflow-wrap: anywhere;
	}
</style>
