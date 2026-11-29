<script module lang="ts">
	export const page = { title: 'Space', group: 'Foundations', family: 'Forma y movimiento', order: 7 };
</script>

<script lang="ts">
	import FoundationPage from '../../foundations/FoundationPage.svelte';
	import Modes from '../../foundations/Modes.svelte';
	import { steps, tokens } from '../../foundations/foundations';

	// What each step relates is the canvas'; the steps and their values are read from the tokens
	const relates: Record<string, string> = {
		'space-1': 'Etiqueta y su campo; icono y su texto pequeño.',
		'space-2': 'Dentro de un grupo: botones contiguos, pastillas, texto e icono.',
		'space-3': 'Padding vertical de controles y filas.',
		'space-4': 'Entre elementos, padding horizontal de campos, orilla de pantalla en móvil.',
		'space-6': 'Entre bloques; orilla de pantallas de lectura y avisos.',
		'space-8': 'Padding interno de tarjeta. Entre tarjetas va el medianil de Layout.',
		'space-10': 'Entre secciones de una pantalla; texto → botón en páginas editoriales.',
		'space-12': 'Margen lateral de escritorio; arriba y abajo de una sección en móvil.',
		'space-16': 'Título de sección → su contenido (editorial).',
		'space-20': 'Relleno de un bloque de color; arriba y abajo de una sección en escritorio.',
		'space-24': 'Entre secciones editoriales en móvil.',
		'space-40': 'Entre secciones editoriales en escritorio.'
	};
</script>

<FoundationPage lede="Escala de 4 px organizada por proximidad: lo más relacionado va más cerca. Cada paso tiene una relación asignada. Columnas, márgenes y saltos por ancho de pantalla están en Layout.">
	<section>
		<h2>Scale</h2>
		<div class="scroll">
			<table>
				<thead>
					<tr><th>Token</th><th>Value</th><th>Step</th><th>Relationship</th></tr>
				</thead>
				<tbody>
					{#each steps(tokens) as step (step.name)}
						<tr data-space={step.name}>
							<td><code>--{step.name}</code></td>
							<td><span data-value>{step.value}</span></td>
							<td class="draw"><span class="bar" style:width="var(--{step.name})"></span></td>
							<td>{relates[step.name] ?? ''}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>

	<section>
		<h2>In products</h2>
		<p>Las pantallas de producto usan sobre todo 8, 16, 24 y 40. Lo que se toca y va de orilla a orilla (barra de pestañas, acción de abajo, botón principal) se separa 16 px de la orilla; el contenido de lectura conserva 24.</p>
		<Modes name="group">
			{#snippet children()}
				<span class="tag">Group · <code>--space-2</code></span>
				<div class="group">
					<button type="button" class="t-pill" aria-pressed="true">Todo</button>
					<button type="button" class="t-pill" aria-pressed="false">Activos</button>
					<button type="button" class="t-pill" aria-pressed="false">Archivados</button>
				</div>
			{/snippet}
		</Modes>
		<Modes name="field">
			{#snippet children()}
				<span class="tag">Field · label <code>--space-2</code> · help <code>--space-2</code></span>
				<div class="field">
					<label class="t-label" for="space-email">Correo electrónico</label>
					<input id="space-email" class="t-input" type="email" placeholder="nombre@ejemplo.com" />
					<span class="t-help">Te escribiremos solo para avisos de tu cuenta.</span>
				</div>
			{/snippet}
		</Modes>
	</section>

	<section>
		<h2>Rules</h2>
		<ol class="rules">
			<li><b>Solo la escala</b><span>Ningún valor fuera de la escala. Si un hueco no cae en ella, se usa el paso más cercano hacia arriba.</span></li>
			<li><b>Tocar: {tokens.size.touchMin.replace('px', '')} y {tokens.size.buttonPrimary.replace('px', '')}</b><span>Áreas táctiles de {tokens.size.touchMin.replace('px', ' px')} como mínimo; el botón principal mide {tokens.size.buttonPrimary.replace('px', '')}.</span></li>
			<li><b>Espacio, no cajas</b><span>Las secciones se separan con espacio, no con cajas. El filete de 1 px nunca va de borde a borde.</span></li>
		</ol>
	</section>
</FoundationPage>

<style>
	.draw {
		width: 180px;
	}
	.bar {
		display: block;
		height: 16px;
		border-radius: 2px;
		background: var(--accent);
	}
	.group {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}
	.field {
		display: grid;
		gap: var(--space-2);
	}
</style>
