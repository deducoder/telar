<script module lang="ts">
	export const page = { title: 'Space', group: 'Foundations', family: 'Forma y movimiento', order: 7 };
</script>

<script lang="ts">
	import FoundationPage from '../../foundations/FoundationPage.svelte';
	import Modes from '../../foundations/Modes.svelte';
	import See from '../../foundations/See.svelte';
	import { proximity, steps, tokens } from '../../foundations/foundations';

	// The distances are read from the tokens; the pieces that stand apart by them are of a generic screen
	const jumps = proximity(tokens);
	const pixels = (name: string) => parseFloat(steps(tokens).find((one) => one.name === name)!.value);
	const field = pixels('space-1');
	const sections = jumps.sections.mobile;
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
	{#snippet gap(size: number, axis: 'x' | 'y' = 'y')}
		<span class="gap {axis}" data-gap={size} data-axis={axis} style:--gap="{size}px"></span>
	{/snippet}

	<section>
		<h2>Tres distancias</h2>
		<p>Lo más relacionado va más cerca. El color marca el hueco.</p>
		<div class="grid">
			<article class="card" data-distance="inside">
				<div class="stage">
					<span class="label">Correo</span>
					{@render gap(field)}
					<span class="piece">nombre@ejemplo.com</span>
					{@render gap(jumps.inside)}
					<div class="chips">
						<span class="piece">Hoy</span>{@render gap(jumps.inside, 'x')}<span class="piece">Semana</span>{@render gap(jumps.inside, 'x')}<span class="piece">Mes</span>
					</div>
				</div>
				<div class="about">
					<b class="name">Dentro de un grupo</b>
					<p><b>{field}</b> etiqueta y campo · <b>{jumps.inside}</b> piezas contiguas</p>
				</div>
			</article>
			<article class="card" data-distance="between">
				<div class="stage">
					<span class="piece">Solicitud 7F3K</span>
					{@render gap(jumps.between)}
					<span class="piece">Solicitud 9MZ1</span>
					{@render gap(jumps.groups)}
					<span class="piece">Aviso: hay una en pausa</span>
				</div>
				<div class="about">
					<b class="name">Entre piezas</b>
					<p><b>{jumps.between}</b> elementos · <b>{jumps.titleToContent}</b> título y su contenido · <b>{jumps.groups}</b> bloques</p>
				</div>
			</article>
			<article class="card" data-distance="sections">
				<div class="stage">
					<span class="title">Por atender</span>
					<span class="piece" style:margin-top="{jumps.titleToContent}px">Solicitud 2HQ8</span>
					{@render gap(sections)}
					<span class="title">Resumen</span>
					<span class="piece" style:margin-top="{jumps.titleToContent}px">12 solicitudes</span>
				</div>
				<div class="about">
					<b class="name">Entre secciones</b>
					<p><b>{sections}</b> separa temas distintos</p>
				</div>
			</article>
		</div>
		<See
			items={[
				{ what: `El salto entre secciones crece con el ancho: ${jumps.sections.mobile}, ${jumps.sections.tablet} y ${jumps.sections.desktop}`, path: 'foundations/layout', where: 'Layout' },
				{ what: 'Cuánto mide lo que se toca', path: 'foundations/accessibility', where: 'Accessibility' }
			]}
		/>
	</section>

	<section>
		<h2>Scale</h2>
		<ol class="scale">
			{#each steps(tokens) as step (step.name)}
				<li data-space={step.name}>
					<span class="line"><code>--{step.name}</code><b data-value>{step.value}</b></span>
					<span class="bar" style:width="var(--{step.name})"></span>
					<span data-use>{relates[step.name] ?? ''}</span>
				</li>
			{/each}
		</ol>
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
			<li><b>Espacio, no cajas</b><span>Las secciones se separan con espacio, no con cajas. El filete de 1 px nunca va de borde a borde.</span></li>
		</ol>
	</section>
</FoundationPage>

<style>
	.stage {
		display: flex;
		flex-direction: column;
		padding: 18px 22px;
		border-radius: 22px;
		background: var(--surface-alt);
		font: 400 14px/20px var(--font-text);
	}
	.label {
		font-weight: 500;
	}
	.piece {
		padding: 8px 12px;
		border-radius: var(--radius-card);
		background: var(--surface);
	}
	.chips {
		display: flex;
		flex-wrap: wrap;
		align-items: stretch;
	}
	.title {
		font: 400 20px/28px var(--font-title);
	}
	/* The gap is painted and says what it measures, on its far end */
	.gap {
		position: relative;
		flex: none;
		background: var(--accent-tint);
	}
	.gap.y {
		height: var(--gap);
	}
	.gap.x {
		width: var(--gap);
	}
	.gap.y::after {
		content: attr(data-gap);
		position: absolute;
		top: 50%;
		right: -6px;
		z-index: 1;
		transform: translateY(-50%);
		padding: 1px 7px;
		border-radius: var(--radius-pill);
		background: var(--accent);
		color: var(--on-accent);
		font: 500 12px/16px var(--font-text);
	}
	.name {
		font: 500 16px/22px var(--font-text);
	}
	.scale {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
		gap: 8px;
	}
	.scale li {
		display: flex;
		flex-direction: column;
		gap: 6px;
		min-width: 0;
		padding: 12px 14px;
		border-radius: var(--radius-card);
		background: var(--surface-alt);
		font: 400 14px/20px var(--font-text);
	}
	.line {
		display: flex;
		justify-content: space-between;
		gap: 12px;
	}
	.bar {
		display: block;
		height: 12px;
		border-radius: 2px;
		background: var(--accent);
	}
	[data-use] {
		color: var(--text-muted);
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
