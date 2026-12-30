<script module lang="ts">
	export const page = { title: 'Accessibility', group: 'Foundations', family: 'Pantallas y accesibilidad', order: 13 };
</script>

<script lang="ts">
	import FoundationPage from '../../foundations/FoundationPage.svelte';
	import Modes from '../../Modes.svelte';
	import IconButton from '../../../../../components/IconButton/IconButton.svelte';
	import See from '../../foundations/See.svelte';
	import { tokens } from '../../color/color';
	import { tokens as foundations } from '../../foundations/foundations';
	import { baseSet } from '../../icons/icons';

	// The minimums are the tokens'; what each one asks for, and its notes, are the canvas'
	const { contrast } = tokens.accessibility;
	const minimums = [
		{ key: 'text', what: 'Texto de cualquier tamaño', minimum: contrast.text, notes: 'También etiquetas de 13 px y texto text-muted. 4.3:1 no pasa.' },
		{ key: 'status-tint', what: 'Texto de estado sobre su tinte', minimum: contrast.text, notes: 'El tinte detrás de texto va al 10 o 12 % sobre surface (notice, toast, badge, tag). Al 14 %, warning en claro baja a 4.47:1. Más denso solo un instante, como el presionado.' },
		{ key: 'large-text', what: `Texto de ${contrast.largeTextFrom.replace('px', ' px')} o más`, minimum: contrast.largeText },
		{ key: 'control-border', what: 'Borde de control e icono que informa', minimum: contrast.controlBorder, notes: 'line-strong pasa; line no marca controles.' },
		{ key: 'focus-ring', what: 'Anillo de foco', minimum: contrast.focusRing, notes: 'Sólido de 1.5 px, por eso pasa aunque sea delgado.' }
	];
	const copy = baseSet.find((icon) => icon.name === 'content_copy')!.d;
	const link = baseSet.find((icon) => icon.name === 'link')!.d;
	const share = baseSet.find((icon) => icon.name === 'ios_share')!.d;
	const more = baseSet.find((icon) => icon.name === 'more_vert')!.d;
	const tips = [
		{ part: 'Text', value: 'El mismo aria-label del botón: un verbo y una línea ("Copiar enlace", "Más opciones").' },
		{ part: 'Look', value: '13/18 en peso 500, relleno 6 × 10, esquinas de 8. Fondo surface-raised, borde de 1 en line, sombra flotante, texto text.' },
		{ part: 'Position', value: 'Arriba, centrada, a 8 del botón. Junto a un borde se alinea al lado del botón (t-tip--start, t-tip--end).' },
		{ part: 'Timing', value: 'Puntero: a los 500 ms; se va 100 ms después de salir. Foco de teclado: al instante. Táctil: al mantener presionado 500 ms; se va 1.5 s después de soltar.' },
		{ part: 'Dismiss', value: 'Esc, salir del botón o perder el foco. El puntero puede pasar sobre la etiqueta sin que se cierre.' }
	];
</script>

{#snippet glyph(d: string)}
	<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path {d} /></svg>
{/snippet}

<FoundationPage lede="Las reglas que todo componente y toda pantalla cumplen en los dos temas. Se revisan antes de dar un tablero por decidido, no después.">
	<section data-section="contrast">
		<h2>Contrast</h2>
		<ul class="tiles">
			{#each minimums as one (one.key)}
				<li data-contrast={one.key} data-minimum={one.minimum}>
					<span class="figure">{one.minimum}:1</span>
					<b>{one.what}</b>
					{#if one.notes}<p>{one.notes}</p>{/if}
				</li>
			{/each}
		</ul>
		<See items={[{ what: 'Cuánto mide cada rol', path: 'foundations/color-roles', where: 'Color roles' }]} />
	</section>

	<section data-section="focus">
		<h2>Focus</h2>
		<p>Usa el tabulador en cada ejemplo; aquí se muestra el foco ya puesto.</p>
		<Modes>
			{#snippet children()}
				<div class="row" data-example="focus">
					<button type="button" class="t-btn t-btn--primary is-focus" data-focus="primary">Principal</button>
					<button type="button" class="t-btn t-btn--secondary is-focus" data-focus="secondary">Secundario</button>
					<button type="button" class="t-link is-focus" data-focus="link">Enlace</button>
					<input class="t-input is-focus" data-focus="name" aria-label="Nombre" placeholder="Nombre" />
				</div>
			{/snippet}
		</Modes>
		<ol class="rules">
			<li><b>Solo con teclado</b><span>El foco solo se ve con teclado (<code>:focus-visible</code>) y nunca se quita sin reemplazo.</span></li>
			<li><b>Entra y vuelve</b><span>Al abrir una hoja o un diálogo el foco entra en ella; al cerrarla vuelve al control que la abrió.</span></li>
			<li><b>Orden visual</b><span>El orden de tabulación sigue el orden visual.</span></li>
			<li><b>Un solo color</b><span>El anillo es del color de acento en todos los controles, encendidos o apagados; <code>danger</code> si destruye o tiene un error, y <code>success</code> en un campo comprobado.</span></li>
			<li><b>El enlace</b><span>Un enlace suelto, del pie o de la ruta de páginas lleva el anillo en lugar de su línea: de 30 de alto, 6 a cada lado del texto y esquinas de 8. Dentro de un párrafo el anillo rodea cada renglón del enlace, también en lugar de su línea.</span></li>
		</ol>
		<See items={[{ what: 'De qué color es el anillo y los demás estados', path: 'foundations/states', where: 'States' }]} />
	</section>

	<section data-section="labels">
		<h2>Icon button labels</h2>
		<p>Todo botón solo de icono muestra el nombre de su acción en una etiqueta arriba. Flota como el botón de icono flotante: superficie elevada, borde <code>line</code> y sombra flotante.</p>
		<Modes>
			{#snippet children()}
				<div class="row tips" data-example="labels">
					<IconButton label="Copiar enlace">{@render glyph(copy)}</IconButton>
					<IconButton label="Compartir">{@render glyph(share)}</IconButton>
					<IconButton label="Más opciones">{@render glyph(more)}</IconButton>
				</div>
				<small>Vivo: pasa el puntero, usa el tabulador o mantén presionado.</small>
			{/snippet}
		</Modes>
		<ul class="tiles">
			{#each tips as one (one.part)}<li data-tip={one.part}><b>{one.part}</b><span>{one.value}</span></li>{/each}
		</ul>
		<ol class="rules">
			<li><b>Si hay texto, no hay etiqueta</b><span>Un botón con texto visible no repite su nombre en una etiqueta. Si la acción necesita explicarse, no es un botón de icono: lleva texto.</span></li>
			<li><b>Un nombre por acción</b><span>La etiqueta repite el <code>aria-label</code>, nunca agrega información ni atajos: un nombre por acción.</span></li>
			<li><b>Al tocar, actúa</b><span>En táctil nunca aparece con un toque, solo al mantener presionado; el toque hace la acción.</span></li>
			<li><b>Cumple WCAG 1.4.13</b><span>Cumple WCAG 1.4.13: se cierra con Esc, se puede pasar el puntero encima y no se va sola mientras se lee.</span></li>
		</ol>
	</section>

	<section data-section="targets">
		<h2>Touch targets</h2>
		<Modes>
			{#snippet children()}
				<div class="targets" data-example="targets">
					<span class="target"><button type="button" class="t-iconbtn" data-target="minimum" aria-label="Enlace">{@render glyph(link)}</button><small>Botón de ícono</small></span>
					<span class="target"><button type="button" class="t-btn t-btn--primary" data-target="primary">Guardar</button><small>Botón</small></span>
					<span class="target"><input class="t-input" data-target="field" aria-label="Nombre" placeholder="Nombre" /><small>Campo</small></span>
				</div>
			{/snippet}
		</Modes>
		<p>Todo lo que se toca mide {foundations.size.touchMin.replace('px', ' px')} como mínimo; un botón y un campo miden {foundations.size.control.touch.replace('px', '')}. En una computadora con ratón se ven de {foundations.size.control.mouse.replace('px', '')} y, chicos, de {foundations.size.controlSmall.mouse.replace('px', '')}. Un icono pequeño conserva {foundations.size.touchMin.replace('px', ' px')} de área tocable aunque se dibuje a 20 o 24.</p>
	</section>

	<section data-section="rules">
		<h2>Rules</h2>
		<ol class="rules">
			<li><b>Elementos reales</b><span>Elementos reales: <code>button</code>, <code>a href</code>, <code>input</code> con su <code>label</code>. Nunca un <code>div</code> con clic.</span></li>
			<li><b>Nombre en cada icono</b><span>Botón solo de icono: siempre con <code>aria-label</code> y con su etiqueta visible (ver Icon button labels). Icono decorativo: <code>aria-hidden</code>.</span></li>
			<li><b>Nunca solo por color</b><span>Ningún estado depende solo del color: error, éxito, advertencia e información llevan icono y texto. Un color que hay que distinguir también cambia de claridad, no solo de tono. Un enlace dentro de un párrafo lleva siempre su línea; suelto puede ir sin ella (01 Buttons, Link).</span></li>
			<li><b>Apagado, a la mitad</b><span>Lo apagado es la misma pieza a la mitad y no responde. Si dice algo, como un campo, una fila o una opción, su texto se lee completo en gris. Si algo no se puede usar, se dice por qué.</span></li>
			<li><b>El error, junto al campo</b><span>El error de un campo va debajo de él, enlazado con <code>aria-describedby</code>, y el foco va al primer campo con error.</span></li>
			<li><b>Idiomas y texto completo</b><span>Cada fragmento lleva su <code>lang</code> (es, en, tzo, tzh). El texto crece hacia abajo; nada se corta con puntos suspensivos salvo el toast y estas excepciones con nombre: el nombre en la fila que vende (un renglón), en la tarjeta con foto que vende (dos renglones), el nombre en el lugar de su foto que falta (tres renglones), la segunda línea de la choice row (dos renglones), el valor de un par de una lista de datos marcado de una sola línea (<code>t-dl-1</code>) y la parte de la segunda línea de una fila que el producto marca para cortar (<code>t-row-cut</code>), para que el precio que le sigue se vea. Lo cortado siempre se lee completo en la hoja que abre y en su nombre accesible.</span></li>
			<li><b>320 y 200 %</b><span>Las pantallas funcionan a {tokens.accessibility.minWidth} de ancho y con el texto al {tokens.accessibility.textZoom}.</span></li>
		</ol>
		<See items={[{ what: 'Qué pasa con movimiento reducido', path: 'foundations/motion', where: 'Motion' }]} />
	</section>
</FoundationPage>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px;
	}
	.row :global(.t-input) {
		width: 160px;
	}
	.tips {
		/* The label floats above its button: room for it */
		padding-top: 44px;
	}
	.targets {
		display: grid;
		gap: 12px;
		justify-items: start;
	}
	.target {
		display: flex;
		align-items: center;
		gap: 12px;
	}
	.target :global(.t-input) {
		width: 160px;
	}
	/* A minimum is read by its figure */
	.figure {
		font: 400 38px/44px var(--font-title);
	}
	li[data-contrast] b {
		font: 500 16px/24px var(--font-text);
	}
	li[data-contrast] p {
		margin: 0;
		color: var(--text-muted);
	}
	small {
		font: 400 13px/18px var(--font-text);
		color: var(--text-muted);
	}
</style>
