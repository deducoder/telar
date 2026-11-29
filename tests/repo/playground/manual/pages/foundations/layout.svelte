<script module lang="ts">
	export const page = { title: 'Layout', group: 'Foundations', family: 'Forma y movimiento', order: 8 };
</script>

<script lang="ts">
	import { MediaQuery } from 'svelte/reactivity';
	import FoundationPage from '../../foundations/FoundationPage.svelte';
	import Frame from '../../foundations/Frame.svelte';
	import InAction from '../../foundations/InAction.svelte';
	import Modes from '../../foundations/Modes.svelte';
	import { breakpoints, proximity, tokens } from '../../foundations/foundations';

	const all = breakpoints(tokens);
	const jumps = proximity(tokens);
	// The screens of the canvas are drawn at 360, 768 and 1440; the cards take 2 of 4, 2 of 8 and 3 of 12 columns
	const screens = [
		{ name: 'mobile', width: 360, span: 2, label: 'Mobile · 360' },
		{ name: 'tablet', width: 768, span: 2, label: 'Tablet · 768' },
		{ name: 'desktop', width: 1440, span: 3, label: 'Desktop · 1440' }
	].map((screen) => ({ ...screen, one: all.find((one) => one.name === screen.name)! }));

	// The jump between sections is the one of the width the manual is open at
	const desktop = new MediaQuery(`min-width: ${all[2].min}px`);
	const tablet = new MediaQuery(`min-width: ${all[1].min}px`);
	const width = $derived(desktop.current ? 'desktop' : tablet.current ? 'tablet' : 'mobile') as 'mobile' | 'tablet' | 'desktop';

	const rhythm = $derived([
		{ key: 'inside', value: jumps.inside, says: 'dentro de una pieza' },
		{ key: 'between', value: jumps.between, says: 'entre piezas' },
		{ key: 'groups', value: jumps.groups, says: 'entre grupos' },
		{ key: 'sections', value: jumps.sections[width], says: `entre secciones · ${jumps.sections.tablet} tablet · ${jumps.sections.desktop} desktop` },
		{ key: 'titleToContent', value: jumps.titleToContent, says: 'título → contenido' }
	]);
	const centered: [string, string][] = [
		['Identidad', 'Logo y nombre de un perfil.'],
		['Estado vacío o de éxito', '"Aún no hay elementos", "Cambios guardados" a pantalla completa.'],
		['Pantalla de un solo foco', 'Acceso, contraseña, bienvenida.'],
		['Aviso de un solo mensaje', 'Diálogo de confirmación corto.']
	];
</script>

<FoundationPage lede="La trama sobre la que se acomoda todo: columnas, márgenes y una línea base de {tokens.layout.baseline.replace('px', ' px')}, en móvil, tableta y escritorio. Space da los valores; este tablero dice dónde va cada uno. Todo arranca en un mismo borde y el espacio dice qué tan relacionadas están dos piezas.">
	<section>
		<h2>Breakpoints</h2>
		<div class="scroll">
			<table>
				<thead>
					<tr><th>Name</th><th>Width</th><th>Columns</th><th>Margin</th><th>Gutter</th><th>Container</th><th>Sections</th><th>Navigation</th></tr>
				</thead>
				<tbody>
					{#each all as one (one.name)}
						<tr data-breakpoint={one.name}>
							<td>{one.name}</td>
							<td>{one.range}</td>
							<td>{one.columns}</td>
							<td>{one.margin}</td>
							<td>{one.gutter}</td>
							<td>{one.container ?? 'Todo el ancho'}</td>
							<td>{one.section}</td>
							<td>{one.navigation}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<p>Las pantallas se diseñan primero para móvil y crecen hacia escritorio. Un texto de lectura no pasa de {tokens.type.readingMeasure.maxWidth.replace('px', ' px')} aunque haya espacio: 6 de {all[2].columns} columnas en escritorio.</p>
	</section>

	<section>
		<h2>Grids</h2>
		<p>La misma pantalla genérica en los tres anchos, dibujada con sus columnas, sus márgenes y su medianil reales. Las columnas se ven en el color del acento. Las tarjetas ocupan 2 de 4, 2 de 8 y 3 de 12: dos, cuatro y cuatro por fila.</p>
		<Modes name="grids">
			{#snippet children()}
				{#each screens as screen (screen.name)}
					<div class="screen" data-grid={screen.name}>
						<span class="tag">{screen.label} · {screen.one.columns} columnas{#if screen.one.container}{' '}en un contenedor de {screen.one.container}{/if}</span>
						<Frame width={screen.width}>
							<div class="canvas" style:width="{screen.width}px" style:padding="24px {screen.one.margin}px">
								<p class="screen-title">Título de pantalla</p>
								<div class="stage" style:max-width={screen.one.container ? `${screen.one.container}px` : 'none'}>
									<div class="columns" style:grid-template-columns="repeat({screen.one.columns}, 1fr)" style:gap="0 {screen.one.gutter}px">
										{#each { length: screen.one.columns } as _, index (index)}<i></i>{/each}
									</div>
									<div class="cards" style:grid-template-columns="repeat({screen.one.columns}, 1fr)" style:gap="{screen.one.gutter}px">
										{#each { length: (screen.one.columns / screen.span) * 2 } as _, index (index)}
											<div class="card" style:grid-column="span {screen.span}">Elemento</div>
										{/each}
									</div>
								</div>
							</div>
						</Frame>
					</div>
				{/each}
			{/snippet}
		</Modes>
	</section>

	<InAction />

	<section>
		<h2>Proximity</h2>
		<p>Cuatro saltos, siempre los mismos. Entre más relacionadas, más cerca. El salto entre secciones crece con el ancho; los otros tres no cambian. La página muestra el de este ancho: {jumps.sections[width]}.</p>
		<Modes name="proximity">
			{#snippet children()}
				{#each rhythm as jump (jump.key)}
					<div class="jump" data-jump={jump.key} style:row-gap="{jump.value}px">
						<span class="piece">Etiqueta</span>
						<span class="piece">Etiqueta</span>
					</div>
					<span class="tag">{jump.value} · {jump.says}</span>
				{/each}
			{/snippet}
		</Modes>
	</section>

	<section>
		<h2>Alignment</h2>
		<p>{tokens.layout.alignment} Por defecto, todo arranca en el borde izquierdo de la retícula y el texto va alineado a la izquierda sin justificar.</p>
		<Modes name="alignment">
			{#snippet children()}
				<div class="aligned" data-align="left">
					<span class="tag">One left edge</span>
					<strong>Título de pantalla</strong>
					<span>Todo arranca en el mismo borde.</span>
				</div>
				<div class="aligned centered" data-align="center">
					<span class="tag">Centered block</span>
					<strong>Aún no hay elementos</strong>
					<span>Cuando agregues el primero aparecerá aquí.</span>
					<button type="button" class="t-btn t-btn--primary">Agregar</button>
				</div>
			{/snippet}
		</Modes>
		<div class="scroll">
			<table>
				<thead>
					<tr><th>Centered, when</th><th>Example</th></tr>
				</thead>
				<tbody>
					{#each centered as [when, example] (when)}
						<tr><td>{when}</td><td>{example}</td></tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>

	<section>
		<h2>Rules</h2>
		<ol class="rules">
			<li><b>Todo en múltiplos de {tokens.layout.baseline.replace('px', '')}</b><span>Todo alto de línea y todo espacio es múltiplo de {tokens.layout.baseline.replace('px', '')}. Un tamaño de texto cuyo alto de línea no cae en la línea base se ajusta (17/22 pasa a 16/24).</span></li>
			<li><b>Columnas enteras</b><span>Lo que se acomoda en filas o rejillas ocupa columnas enteras: nada se mide con un ancho suelto.</span></li>
			<li><b>El medianil separa tarjetas</b><span>El espacio entre tarjetas de una rejilla es el medianil del ancho: {all[0].gutter} en móvil, {all[1].gutter} en tableta y escritorio.</span></li>
			<li><b>Centrado, con eje propio</b><span>Un bloque centrado tiene su propio eje: dentro de él nada se alinea a la izquierda, y su texto no pasa de dos líneas.</span></li>
			<li><b>La hoja puede ser diálogo</b><span>Lo que en móvil es una hoja que sube, en escritorio puede ser un diálogo centrado o un panel lateral. La decisión es del componente.</span></li>
		</ol>
	</section>
</FoundationPage>

<style>
	.screen {
		display: grid;
		gap: 8px;
		min-width: 0;
	}
	.tag {
		font: 400 13px/18px var(--font-text);
		color: var(--text-muted);
	}
	.canvas {
		box-sizing: border-box;
		background: var(--surface-alt);
		border-radius: var(--radius-card);
	}
	.screen-title {
		margin: 0 0 16px;
		font: 400 28px/32px var(--font-title);
	}
	.stage {
		position: relative;
		margin-inline: auto;
	}
	.columns {
		position: absolute;
		inset: 0;
		display: grid;
	}
	.columns i {
		background: var(--accent-tint);
		box-shadow: inset 0 0 0 1px var(--accent);
	}
	.cards {
		position: relative;
		display: grid;
	}
	.card {
		padding: 16px;
		border-radius: var(--radius-card);
		background: var(--surface);
		font: 400 14px/20px var(--font-text);
	}
	.jump {
		display: grid;
	}
	.piece {
		padding: 4px 12px;
		border-radius: var(--radius-photo);
		background: var(--surface-alt);
		font: 400 14px/20px var(--font-text);
	}
	.aligned {
		display: grid;
		gap: 4px;
		justify-items: start;
		text-align: start;
	}
	.centered {
		justify-items: center;
		text-align: center;
		gap: 8px;
	}
	.aligned strong {
		font: 400 20px/28px var(--font-title);
	}
</style>
