<script module lang="ts">
	export const page = { title: 'Accessibility', group: 'Foundations', family: 'Pantallas y accesibilidad', order: 12 };
</script>

<script lang="ts">
	import Article from '../../Article.svelte';
	import Modes from '../../Modes.svelte';
	import Tooltip from '../../../../../../components/Tooltip.svelte';
	import Ratio from '../../color/Ratio.svelte';
	import { modes, roleContrast, tokens } from '../../color/color';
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
	const measured = ['text', 'text-muted', 'line-strong'];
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

<Article lede="Las reglas que todo componente y toda pantalla cumplen en los dos temas. Se revisan antes de dar un tablero por decidido, no después.">
	<section data-section="contrast">
		<h2>Contrast</h2>
		<div class="scroll">
			<table>
				<thead><tr><th>What</th><th>Minimum</th><th>Notes</th></tr></thead>
				<tbody>
					{#each minimums as one (one.key)}
						<tr data-contrast={one.key} data-minimum={one.minimum}><td>{one.what}</td><td>{one.minimum}:1</td><td>{one.notes ?? ''}</td></tr>
					{/each}
				</tbody>
			</table>
		</div>
		<p class="note">Medido con los valores de los tokens, contra <code>surface</code>:</p>
		<div class="scroll">
			<table>
				<thead><tr><th>Role</th><th>Claro</th><th>Oscuro</th></tr></thead>
				<tbody>
					{#each measured as name (name)}
						<tr>
							<td><code>--{name}</code></td>
							{#each modes as mode (mode)}
								{@const found = roleContrast(tokens, name, mode)!}
								<td><span data-measured={name} data-mode={mode} data-ratio={found.ratio}><Ratio measure={found} {mode} /></span></td>
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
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
		<ul class="rules">
			<li>El foco solo se ve con teclado (<code>:focus-visible</code>) y nunca se quita sin reemplazo.</li>
			<li>Al abrir una hoja o un diálogo el foco entra en ella; al cerrarla vuelve al control que la abrió.</li>
			<li>El orden de tabulación sigue el orden visual.</li>
			<li>El anillo toma el color del control en su estado: <code>line-strong</code> si está apagado o es secundario, acento si está encendido o es principal, <code>danger</code> si destruye. Switch, checkbox y radio apagados llevan anillo gris; encendidos, de acento.</li>
			<li>El enlace no lleva anillo: con foco, el texto y el subrayado pasan a acento sobre el tinte de acento, del alto de la línea y con esquinas de 8. Funciona igual suelto y dentro de un párrafo.</li>
		</ul>
	</section>

	<section data-section="labels">
		<h2>Icon button labels</h2>
		<p>Todo botón solo de icono muestra el nombre de su acción en una etiqueta arriba. Flota como el botón de icono flotante: superficie elevada, borde <code>line</code> y sombra flotante.</p>
		<Modes>
			{#snippet children()}
				<div class="row tips" data-example="labels">
					<Tooltip label="Copiar enlace">{@render glyph(copy)}</Tooltip>
					<Tooltip label="Compartir">{@render glyph(share)}</Tooltip>
					<Tooltip label="Más opciones">{@render glyph(more)}</Tooltip>
				</div>
				<small>Vivo: pasa el puntero, usa el tabulador o mantén presionado.</small>
			{/snippet}
		</Modes>
		<div class="scroll">
			<table>
				<thead><tr><th>Part</th><th>Value</th></tr></thead>
				<tbody>
					{#each tips as one (one.part)}<tr><td>{one.part}</td><td>{one.value}</td></tr>{/each}
				</tbody>
			</table>
		</div>
		<ul class="rules">
			<li>Un botón con texto visible no lleva etiqueta. Si la acción necesita explicarse, no es un botón de icono: lleva texto.</li>
			<li>La etiqueta repite el <code>aria-label</code>, nunca agrega información ni atajos: un nombre por acción.</li>
			<li>En táctil nunca aparece con un toque, solo al mantener presionado; el toque hace la acción.</li>
			<li>Cumple WCAG 1.4.13: se cierra con Esc, se puede pasar el puntero encima y no se va sola mientras se lee.</li>
		</ul>
	</section>

	<section data-section="targets">
		<h2>Touch targets</h2>
		<Modes>
			{#snippet children()}
				<div class="targets" data-example="targets">
					<span class="target"><button type="button" class="t-iconbtn" data-target="minimum" aria-label="Enlace">{@render glyph(link)}</button><small>44 · mínimo</small></span>
					<span class="target"><button type="button" class="t-btn t-btn--primary" data-target="primary">Guardar</button><small>56 · botón principal</small></span>
					<span class="target"><input class="t-input" data-target="field" aria-label="Nombre" placeholder="Nombre" /><small>52 · campo</small></span>
				</div>
			{/snippet}
		</Modes>
		<p class="note">Un icono pequeño conserva 44 px de área tocable aunque se dibuje a 20 o 24.</p>
	</section>

	<section data-section="rules">
		<h2>Rules</h2>
		<ul class="rules">
			<li>Elementos reales: <code>button</code>, <code>a href</code>, <code>input</code> con su <code>label</code>. Nunca un <code>div</code> con clic.</li>
			<li>Botón solo de icono: siempre con <code>aria-label</code> y con su etiqueta visible (ver Icon button labels). Icono decorativo: <code>aria-hidden</code>.</li>
			<li>Ningún estado depende solo del color: error, éxito, advertencia e información llevan icono y texto. Un color que hay que distinguir también cambia de claridad, no solo de tono. Un enlace dentro de un párrafo lleva siempre su línea; suelto puede ir sin ella (01 Buttons, Link).</li>
			<li>Deshabilitado sin opacidad: <code>line</code> con <code>text-muted</code>. Si algo no se puede usar, se dice por qué.</li>
			<li>El error de un campo va debajo de él, enlazado con <code>aria-describedby</code>, y el foco va al primer campo con error.</li>
			<li>Con <code>prefers-reduced-motion</code> los desplazamientos pasan a 0 y las duraciones a 120 ms.</li>
			<li>Cada fragmento lleva su <code>lang</code> (es, en, tzo, tzh). El texto crece hacia abajo; nada se corta con puntos suspensivos salvo el toast y estas excepciones con nombre: el nombre en la fila que vende (un renglón), en la tarjeta con foto que vende (dos renglones) y la segunda línea de la choice row (dos renglones). Lo cortado siempre se lee completo en la hoja que abre y en su nombre accesible.</li>
			<li>Las pantallas funcionan a {tokens.accessibility.minWidth} de ancho y con el texto al {tokens.accessibility.textZoom}.</li>
		</ul>
	</section>
</Article>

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
	small {
		font: 400 12px/16px var(--font-text);
		color: var(--text-muted);
	}
</style>
