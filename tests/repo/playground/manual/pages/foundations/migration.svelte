<script module lang="ts">
	export const page = { title: 'Migration', group: 'Foundations', family: 'Contrato', order: 19 };
</script>

<script lang="ts">
	import log from '../../../../../../CHANGELOG.md?raw';
	import ChangeLists from '../../ChangeLists.svelte';
	import { installCommand } from '../../install';
	import { changesBetween, parseChangelog } from '../../changelog';
	import FoundationPage from '../../foundations/FoundationPage.svelte';

	// Read from CHANGELOG.md when the manual is built. The two ends are fixed: this guide does not take what comes after v0.9.0
	const lists = changesBetween(parseChangelog(log).versions, '0.7.0', '0.9.0');
	const nothing = (title: string) => lists.find((list) => list.title === title)!.items[0].text === 'Nada.';

	const codes = [
		['0', 'no hay nada que cambiar.'],
		['1', 'hay usos que cambiar, así que un CI se detiene.'],
		['2', 'no pudo revisar: no se le dijo qué, una ruta no existe o un .svelte no se puede leer.']
	];
</script>

<FoundationPage lede="Cómo pasar un producto de Telar v0.7.0 a v0.9.0 de una sola vez, sin revisar versión por versión.">
	<section data-check>
		<h2>Before upgrading</h2>
		<p><code>telar-check</code> llega con v0.9.0, así que primero instala la versión nueva en una rama de tu producto:</p>
		<pre><code>{installCommand('0.9.0')}</code></pre>
		<p>Antes de publicar esa rama, córrelo sobre tus carpetas de código y de pruebas:</p>
		<pre><code>npx telar-check src tests</code></pre>
		<p>Por cada uso dice el archivo, la línea, el nombre y qué usar en su lugar; no cambia ningún archivo. En este tramo no se quitó ni se deprecó nada: lo que puede listar en un producto de v0.7.0 son las piezas internas que usa y, si siguen ahí, usos de lo que se quitó antes. Una pieza interna no tiene reemplazo: se quita. Termina con:</p>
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
</style>
