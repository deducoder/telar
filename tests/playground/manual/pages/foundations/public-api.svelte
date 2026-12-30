<script module lang="ts">
	export const page = { title: 'Public API', group: 'Foundations', family: 'Contrato', order: 17 };
</script>

<script lang="ts">
	import scopes from '../../../../../styles/pieces.json';
	import source from '../../../../../tokens/tokens.json';
	import { buildTokensCss } from '../../../../../tokens/css';
	import FoundationPage from '../../foundations/FoundationPage.svelte';
	import See from '../../foundations/See.svelte';

	// What Telar promises to keep is read from `styles/pieces.json` and from the tokens when the manual is built: nothing here is a list written by hand
	const pieces = Object.entries(scopes as Record<string, 'public' | 'internal'>);
	const open = pieces.filter(([, scope]) => scope === 'public');
	const internal = pieces.filter(([, scope]) => scope === 'internal');
	// The levels a product can change on its own: the layers are in `telar.css` and the rest comes with the tokens
	const levels = ['--z-bar', '--z-sheet', '--z-dialog', '--z-toast'];
	const tokens = [...new Set([...buildTokensCss(source as never).matchAll(/(--[a-z0-9-]+):/g)].map((one) => one[1]))].sort();
</script>

<FoundationPage lede="Telar promete mantener lo que un producto puede usar. Cada clase del CSS es pública o interna, y eso está escrito en styles/pieces.json: una clase que falte ahí o no diga cuál es, rompe las pruebas.">
	<section>
		<h2>Public pieces</h2>
		<p>{open.length} clases se escriben en el marcado de un producto, tal como las muestran los ejemplos del manual y <code>styles/README.md</code>. Un cambio que las quite o las renombre se anuncia y trae su migración.</p>
		<ul class="chips" data-public>
			{#each open as [name] (name)}
				<li data-piece={name} data-scope="public"><code>{name}</code></li>
			{/each}
		</ul>
	</section>

	<section>
		<h2>Internal pieces</h2>
		<p data-internal-note>{internal.length} clases son internas: las dibujan los componentes de Telar o sus propias piezas. No se usa en el marcado ni en las pruebas del producto, y pueden cambiar o desaparecer sin migración.</p>
		<ul class="chips" data-internal>
			{#each internal as [name] (name)}
				<li data-piece={name} data-scope="internal"><code>{name}</code><span class="t-badge t-badge--muted">Interna</span></li>
			{/each}
		</ul>
	</section>

	<section data-customize>
		<h2>What a product can customize</h2>
		<p>Un producto puede cambiar los tokens, que son las variables de <code>tokens.css</code>, y los niveles de las capas. Todo lo demás puede cambiar sin migración.</p>
		<h3>Layers</h3>
		<p data-layers-note>Subir <code>--z-sheet</code> basta: el diálogo y la paleta quedan un nivel arriba de la hoja y el Toast, un nivel arriba del diálogo. <code>--z-dialog</code> y <code>--z-toast</code> solo se definen para fijar un nivel propio; sin ellos se calculan a partir de <code>--z-sheet</code>.</p>
		<ul class="chips">
			{#each levels as name (name)}
				<li data-variable={name}><code>{name}</code></li>
			{/each}
		</ul>
		<h3>Tokens</h3>
		<ul class="chips">
			{#each tokens as name (name)}
				<li data-variable={name}><code>{name}</code></li>
			{/each}
		</ul>
	</section>
	<See items={[{ what: 'Cómo se ve hoy cada estado de una pieza', path: 'foundations/states', where: 'States' }]} />
</FoundationPage>

<style>
	/* Only the arrangement of Telar pieces: the names as a wrapping row of chips */
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.chips li {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 4px 12px;
		border-radius: var(--radius-photo);
		background: var(--surface-alt);
		font: 400 13px/20px var(--font-mono);
	}
	h3 {
		margin: 24px 0 8px;
		font: 400 18px/26px var(--font-title);
	}
</style>
