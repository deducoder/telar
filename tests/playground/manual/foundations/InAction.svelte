<script lang="ts">
	import Frame from './Frame.svelte';
	import Modes from './Modes.svelte';
	import { breakpointOf, tokens } from './foundations';

	/** The generic screen of Layout at the widths the canvas draws it. It reacts to its own width, as the real screen does: the breakpoint it falls in, from the tokens, sets its columns, margin, gutter, jump between sections and navigation. */
	const widths = [360, 600, 768, 1024];
	let width = $state(360);
	let columns = $state(true);
	let baseline = $state(false);

	const bp = $derived(breakpointOf(tokens, width));
	const desktop = $derived(bp.name === 'desktop');
	const title = $derived(bp.name[0].toUpperCase() + bp.name.slice(1));
	const read = $derived(`${width} px · ${title} · ${bp.columns} columnas · margen ${bp.margin} · medianil ${bp.gutter} · secciones ${bp.section} · ${desktop ? 'barra superior' : 'pestañas abajo'}`);

	const items = ['uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho'];
	// The cards take 2 of 4 and 2 of 8 columns, and 3 of 12; the phone and the tablet show four, the desktop eight
	const span = $derived(desktop ? 3 : 2);
	const shown = $derived(desktop ? items : items.slice(0, 4));
	const requests = [
		['7F3K', '10:41 · Plus'],
		['9MZ1', '09:12 · Plus'],
		['2HQ8', '08:47 · Básico']
	];
	const CHEVRON = 'M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z';
	const tabs: [string, string][] = [
		['Explorar', 'M784-120 532-372q-30 24-69 38t-83 14q-109 0-184.5-75.5T120-580q0-109 75.5-184.5T380-840q109 0 184.5 75.5T640-580q0 44-14 83t-38 69l252 252-56 56ZM380-400q75 0 127.5-52.5T560-580q0-75-52.5-127.5T380-760q-75 0-127.5 52.5T200-580q0 75 52.5 127.5T380-400Z'],
		['Colección', 'm260-520 220-360 220 360H260ZM700-80q-75 0-127.5-52.5T520-260q0-75 52.5-127.5T700-440q75 0 127.5 52.5T880-260q0 75-52.5 127.5T700-80Zm-580-20v-320h320v320H120Zm580-60q42 0 71-29t29-71q0-42-29-71t-71-29q-42 0-71 29t-29 71q0 42 29 71t71 29Zm-500-20h160v-160H200v160Zm202-420h156l-78-126-78 126Zm78 0ZM360-340Zm340 80Z'],
		['Agenda', 'M200-80q-33 0-56.5-23.5T120-160v-560q0-33 23.5-56.5T200-800h40v-80h80v80h320v-80h80v80h40q33 0 56.5 23.5T840-720v560q0 33-23.5 56.5T760-80H200Zm0-80h560v-400H200v400Zm0-480h560v-80H200v80Z'],
		['Cuenta', 'M480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q53 0 100-15.5t86-44.5q-39-29-86-44.5T480-280q-53 0-100 15.5T294-220q39 29 86 44.5T480-160Zm0-360q26 0 43-17t17-43q0-26-17-43t-43-17q-26 0-43 17t-17 43q0 26 17 43t43 17Z']
	];
</script>

<section data-in-action>
	<h2>In action</h2>
	<p>La misma pantalla genérica a cada ancho. El marco reacciona a su propio ancho, igual que la pantalla real: columnas, márgenes, medianiles, saltos entre secciones y navegación cambian en cada breakpoint.</p>
	<div class="controls">
		<div class="group">
			{#each widths as one (one)}
				<button type="button" class="t-pill" aria-pressed={width === one} onclick={() => (width = one)}>{one}</button>
			{/each}
		</div>
		<div class="group">
			<button type="button" class="t-pill" aria-pressed={columns} onclick={() => (columns = !columns)}>Columns</button>
			<button type="button" class="t-pill" aria-pressed={baseline} onclick={() => (baseline = !baseline)}>Baseline 4</button>
		</div>
	</div>
	<p class="read">{read}</p>
	<Modes name="in-action">
		{#snippet children()}
			<Frame {width}>
				<div class="vp" data-bp={bp.name} data-cols={columns} data-base={baseline} style:width="{width}px">
					<header class="ltop"><b>Producto</b><nav><a aria-current="page" href="#in-action">Explorar</a><a href="#in-action">Colección</a><a href="#in-action">Agenda</a><a href="#in-action">Cuenta</a></nav></header>
					<main class="lg">
						<div class="lhead s-full"><h1>Explorar</h1><p class="lintro">Un párrafo de lectura que presenta la pantalla. Aunque haya espacio, no pasa de 680 px: en escritorio ocupa 6 de 12 columnas.</p></div>
						<section class="s-full lsec">
							<h2>Destacados</h2>
							<div class="lgrid">
								{#each shown as item (item)}
									<article class="lc" style:grid-column="span {span}"><div class="lc-img"></div><div class="lc-b"><h4>Elemento {item}</h4><p>Detalle breve de una línea.</p></div></article>
								{/each}
							</div>
						</section>
						<section class="s-full lsec lsplit">
							<div class="lcol-a">
								<h2>Por atender</h2>
								<div class="lrows">
									{#each requests as [code, detail] (code)}
										<a class="lr" href="#in-action"><span>Solicitud {code}<small>{detail}</small></span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CHEVRON} /></svg></a>
									{/each}
								</div>
							</div>
							<div class="lcol-b"><h2>Resumen</h2><div class="lsum"><span>Total del día</span><b>$1,240</b><small>12 solicitudes</small></div></div>
						</section>
						<section class="s-full lsec lempty"><div class="lcenter"><h3>Nada por aquí todavía</h3><p>Un bloque solo en su eje se centra completo.</p><button type="button" class="t-btn t-btn--primary">Crear elemento</button></div></section>
					</main>
					<div class="lcols" aria-hidden="true">{#each { length: bp.columns } as _, index (index)}<i></i>{/each}</div>
					<div class="ltab">
						<div class="t-tabbar" style="--tabs:4;--shown:0">
							<span class="t-tabbar-ind"></span>
							{#each tabs as [name, path], index (name)}
								<a href="#in-action" aria-current={index === 0 ? 'page' : undefined}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={path} /></svg><span>{name}</span></a>
							{/each}
						</div>
					</div>
				</div>
			</Frame>
		{/snippet}
	</Modes>
</section>

<style>
	.controls {
		display: flex;
		flex-wrap: wrap;
		gap: 8px 24px;
		align-items: center;
		margin-top: 24px;
	}
	.group {
		display: flex;
		gap: 8px;
	}
	.controls .t-pill[aria-pressed='true'] {
		background: var(--text);
		color: var(--surface);
	}
	.read {
		margin: 16px 0;
		font: 400 14px/20px var(--font-mono);
		color: var(--text-muted);
	}

	/* The screen: its own breakpoint, taken from the tokens by the script, sets the values of its grid */
	.vp {
		position: relative;
		min-height: 760px;
		box-sizing: border-box;
		background: var(--surface);
		color: var(--text);
		border-radius: 24px;
		/* Inside its box: the frame that shrinks the screen cuts whatever is drawn outside it */
		outline: 1px solid var(--line);
		outline-offset: -1px;
		overflow: hidden;
		padding-bottom: 112px;
	}
	.vp[data-bp='desktop'] {
		padding-bottom: 64px;
	}
	.vp[data-base='true'] {
		background-image: repeating-linear-gradient(to bottom, transparent 0 3px, color-mix(in srgb, var(--accent) 22%, transparent) 3px 4px);
	}
	.vp h1,
	.vp h2,
	.vp h3 {
		border: 0;
		padding: 0;
	}
	.lg,
	.lcols {
		--cols: 4;
		--m: 16px;
		--g: 16px;
		--sec: 40px;
	}
	[data-bp='tablet'] .lg,
	[data-bp='tablet'] .lcols {
		--cols: 8;
		--m: 32px;
		--g: 24px;
		--sec: 48px;
	}
	[data-bp='desktop'] .lg,
	[data-bp='desktop'] .lcols {
		--cols: 12;
		--m: 48px;
		--g: 24px;
		--sec: 64px;
	}
	.lg {
		display: grid;
		grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
		column-gap: var(--g);
		row-gap: var(--sec);
		padding: 24px var(--m) 0;
		max-width: calc(1200px + 2 * var(--m));
		margin: 0 auto;
		box-sizing: border-box;
	}
	.s-full {
		grid-column: 1 / -1;
	}
	.lcols {
		position: absolute;
		inset: 0;
		display: none;
		grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
		column-gap: var(--g);
		padding: 0 var(--m);
		max-width: calc(1200px + 2 * var(--m));
		margin: 0 auto;
		box-sizing: border-box;
		pointer-events: none;
		z-index: 4;
	}
	.lcols i {
		background: color-mix(in srgb, var(--accent) 6%, transparent);
		border-left: 1px solid color-mix(in srgb, var(--accent) 30%, transparent);
		border-right: 1px solid color-mix(in srgb, var(--accent) 30%, transparent);
	}
	.vp[data-cols='true'] .lcols {
		display: grid;
	}
	.ltop {
		display: none;
		align-items: center;
		gap: 32px;
		height: 64px;
		padding: 0 48px;
		border-bottom: 1px solid var(--line);
		font: 400 15px/22px var(--font-text);
	}
	[data-bp='desktop'] .ltop {
		display: flex;
	}
	.ltop b {
		font: 400 18px/24px var(--font-title);
	}
	.ltop nav {
		display: flex;
		gap: 4px;
		margin-left: auto;
	}
	.ltop nav a {
		padding: 10px 16px;
		border-radius: 999px;
		color: var(--text-muted);
		text-decoration: none;
	}
	.ltop nav a[aria-current] {
		color: var(--accent);
		background: color-mix(in srgb, var(--accent) 12%, transparent);
		font-weight: 500;
	}
	.ltab {
		position: absolute;
		left: 16px;
		right: 16px;
		bottom: 24px;
		z-index: 3;
		max-width: 480px;
		margin: 0 auto;
	}
	[data-bp='desktop'] .ltab {
		display: none;
	}
	.lhead h1 {
		margin: 0;
		font: 400 32px/40px var(--font-title);
	}
	.lintro {
		margin: 16px 0 0;
		max-width: 680px;
		font: 400 16px/24px var(--font-text);
		color: var(--text-muted);
	}
	[data-bp='desktop'] .lhead {
		display: grid;
		grid-template-columns: repeat(12, minmax(0, 1fr));
		column-gap: 24px;
	}
	[data-bp='desktop'] .lhead h1 {
		grid-column: 1 / -1;
	}
	[data-bp='desktop'] .lintro {
		grid-column: 1 / span 6;
	}
	.lsec h2 {
		margin: 0 0 16px;
		font: 500 18px/26px var(--font-text);
	}
	.lgrid {
		display: grid;
		grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
		gap: var(--g);
	}
	.lc {
		border-radius: 16px;
		background: var(--surface-alt);
		overflow: hidden;
	}
	.lc-img {
		aspect-ratio: 4 / 3;
		background: color-mix(in srgb, var(--text) 8%, var(--surface-alt));
	}
	.lc-b {
		padding: 12px 16px 16px;
	}
	.lc h4 {
		margin: 0;
		font: 500 16px/24px var(--font-text);
	}
	.lc p {
		margin: 4px 0 0;
		font: 400 13px/18px var(--font-text);
		color: var(--text-muted);
	}
	.lsplit {
		display: grid;
		grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
		column-gap: var(--g);
		row-gap: var(--sec);
	}
	.lcol-a,
	.lcol-b {
		grid-column: 1 / -1;
	}
	[data-bp='tablet'] .lcol-a {
		grid-column: 1 / span 5;
	}
	[data-bp='tablet'] .lcol-b {
		grid-column: 6 / -1;
	}
	[data-bp='desktop'] .lcol-a {
		grid-column: 1 / span 8;
	}
	[data-bp='desktop'] .lcol-b {
		grid-column: 9 / -1;
	}
	.lrows {
		display: flex;
		flex-direction: column;
		border-radius: 16px;
		background: var(--surface-alt);
		overflow: hidden;
	}
	.lr {
		display: flex;
		align-items: center;
		gap: 12px;
		min-height: 64px;
		padding: 0 16px;
		color: var(--text);
		text-decoration: none;
		font: 400 16px/24px var(--font-text);
	}
	.lr + .lr {
		border-top: 1px solid var(--line);
	}
	.lr span {
		flex: 1;
		display: flex;
		flex-direction: column;
	}
	.lr small {
		font: 400 13px/18px var(--font-text);
		color: var(--text-muted);
	}
	.lr .t-ico {
		width: 20px;
		height: 20px;
		color: var(--text-muted);
	}
	.lsum {
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding: 24px;
		border-radius: 16px;
		background: var(--surface-alt);
		font: 400 15px/22px var(--font-text);
		color: var(--text-muted);
	}
	.lsum b {
		font: 500 24px/32px var(--font-text);
		font-variant-numeric: tabular-nums;
		color: var(--text);
	}
	.lempty {
		display: grid;
		grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
		column-gap: var(--g);
	}
	.lcenter {
		grid-column: 1 / -1;
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		gap: 8px;
		padding: 32px 0;
	}
	[data-bp='desktop'] .lcenter {
		grid-column: 4 / span 6;
	}
	.lcenter h3 {
		margin: 0;
		font: 400 22px/28px var(--font-title);
	}
	.lcenter p {
		margin: 0;
		font: 400 15px/22px var(--font-text);
		color: var(--text-muted);
	}
	.lcenter :global(.t-btn) {
		margin-top: 16px;
	}
</style>
