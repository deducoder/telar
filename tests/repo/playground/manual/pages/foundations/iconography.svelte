<script module lang="ts">
	export const page = { title: 'Iconography', group: 'Foundations', family: 'Forma y movimiento', order: 11 };
</script>

<script lang="ts">
	import FoundationPage from '../../foundations/FoundationPage.svelte';
	import Modes from '../../Modes.svelte';
	import { baseSet, brandMarks } from '../../icons/icons';

	// The sizes and where each goes are the canvas'
	const sizes = [
		{ size: 16, next: 'Texto de 13–14, en peso 300', where: 'Ayuda y error de campo. El peso 300 iguala el trazo al del texto.' },
		{ size: 20, next: 'Texto de 15–16', where: 'Avisos, botones, dentro de campos.' },
		{ size: 22, next: 'Etiqueta de 12', where: 'Barra de pestañas.' },
		{ size: 24, next: 'Solo', where: 'Botón de icono.' }
	];
	const meanings = [
		{ key: 'go', meaning: 'Ir a otra pantalla, abrir', symbols: ['chevron_right'], note: 'Filas, enlace de tarjeta, "Ver más". No se usa arrow_forward ni →.' },
		{ key: 'back', meaning: 'Volver', symbols: ['arrow_back'] },
		{ key: 'expand', meaning: 'Desplegar', symbols: ['expand_more'] },
		{ key: 'close', meaning: 'Cerrar una hoja o un diálogo', symbols: ['close'] },
		{ key: 'status', meaning: 'Éxito · información · advertencia · error', symbols: ['check_circle', 'info', 'warning', 'cancel'] }
	];
	const path = (name: string) => baseSet.find((icon) => icon.name === name)!.d;
</script>

{#snippet glyph(d: string, size?: 20 | 16 | 22 | 24)}
	<svg class="t-ico" style={size ? `width:${size}px;height:${size}px` : undefined} viewBox="0 -960 960 960" aria-hidden="true"><path {d} /></svg>
{/snippet}

<FoundationPage lede="Material Symbols Outlined, peso 400, en todos los productos. Un solo estilo: nada de iconos dibujados a mano. Este es el set base; un producto agrega los suyos de la misma familia.">
	<section data-section="base-set">
		<h2>Base set</h2>
		<Modes>
			{#snippet children()}
				<div class="grid" data-example="base-set">
					{#each baseSet as icon (icon.name)}
						<span class="cell">{@render glyph(icon.d)}<small>{icon.name}</small></span>
					{/each}
				</div>
			{/snippet}
		</Modes>
	</section>

	<section data-section="sizes">
		<h2>Sizes</h2>
		<Modes>
			{#snippet children()}
				<div class="sizes" data-example="sizes">
					{#each sizes as one (one.size)}
						<span class="size">{@render glyph(path('info'), one.size as 16 | 20 | 22 | 24)}<small>{one.size}</small></span>
					{/each}
				</div>
			{/snippet}
		</Modes>
		<div class="scroll">
			<table>
				<thead><tr><th>Size</th><th>Next to</th><th>Where</th></tr></thead>
				<tbody>
					{#each sizes as one (one.size)}
						<tr><td>{one.size}</td><td>{one.next}</td><td>{one.where}</td></tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>

	<section data-section="meanings">
		<h2>One symbol per meaning</h2>
		<div class="scroll">
			<table>
				<thead><tr><th>Meaning</th><th>Symbol</th></tr></thead>
				<tbody>
					{#each meanings as one (one.key)}
						<tr data-meaning={one.key}>
							<td>{one.meaning}</td>
							<td>
								<span class="symbols">
									{#each one.symbols as name (name)}
										<span class="symbol">{@render glyph(path(name))}<code>{name}</code></span>
									{/each}
								</span>
								{#if one.note}<small class="note">{one.note}</small>{/if}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>

	<section data-section="brand">
		<h2>Brand marks</h2>
		<p>Tres marcas de redes, como excepción con nombre: WhatsApp, Instagram y Facebook. En un solo color, el del texto o el de su contexto; nunca en sus colores de marca.</p>
		<Modes>
			{#snippet children()}
				<div class="brands" data-example="brand">
					{#each brandMarks as mark (mark.name)}
						<a class="t-iconbtn" href="#{mark.name}" aria-label={mark.label}><svg class="t-ico t-ico--brand" viewBox="0 0 24 24" aria-hidden="true"><path d={mark.d} /></svg></a>
					{/each}
				</div>
				<div class="t-line">
					<span class="t-icircle"><svg class="t-ico t-ico--brand" viewBox="0 0 24 24" aria-hidden="true"><path d={brandMarks[0].d} /></svg></span>
					<span>Escribir por WhatsApp<small>Respuesta en horario</small></span>
				</div>
			{/snippet}
		</Modes>
	</section>

	<section data-section="rules">
		<h2>Rules</h2>
		<ol class="rules">
			<li><b>El color del texto</b><span>De Google Fonts, <code>viewBox="0 -960 960 960"</code> y <code>fill="currentColor"</code>: el icono toma el color del texto.</span></li>
			<li><b>Con la primera línea</b><span>El icono se centra con la primera línea del texto, no con el bloque.</span></li>
			<li><b>Solo icono: con nombre</b><span>Botón solo de icono: siempre con <code>aria-label</code> y 44 px de área como mínimo. Icono decorativo: <code>aria-hidden</code>.</span></li>
			<li><b>Marcas de redes</b><span>Logos de redes van con su forma de marca, pero con la medida de Material: el glifo ocupa el área viva de 20 en una caja de 24 (<code>viewBox</code> 0 0 24 24 y 2 px de padding en <code>.t-ico--brand</code>, también dentro de <code>.t-icircle</code>). Solo tres (whatsapp, instagram, facebook, de simple-icons), en un solo color. Van como botón de icono con <code>aria-label</code> que nombra la red y el dueño ("Instagram de Negocio") o como icono de una fila con círculo; fuera de eso, basta el texto.</span></li>
			<li><b>Sin emoji</b><span>Sin emoji. Un icono va en un círculo de color solo en las piezas que lo definen, siempre con el tinte del acento: state head (48, 07), fila bloqueada (40, 04d) y línea con icono (<code>t-icircle</code>, 40).</span></li>
			<li><b>Estados de flujo</b><span>Estados de flujo: enviado <code>mark_email_read</code>, enlace vencido <code>link_off</code>, desactivado <code>block</code>, sin conexión <code>cloud_off</code>.</span></li>
			<li><b>Historial y lealtad</b><span>Historial propio: <code>receipt_long</code>. Tarjeta de sellos: <code>loyalty</code>; su regalo: <code>redeem</code>. Promociones: <code>sell</code>.</span></li>
		</ol>
	</section>
</FoundationPage>

<style>
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(72px, 1fr));
		gap: 16px 8px;
	}
	.cell,
	.size,
	.symbol {
		display: flex;
		align-items: center;
	}
	.cell {
		flex-direction: column;
		gap: 6px;
		min-width: 0;
	}
	small {
		font: 400 11px/14px var(--font-text);
		color: var(--text-muted);
		max-width: 100%;
		overflow-wrap: anywhere;
		text-align: center;
	}
	.sizes,
	.brands {
		display: flex;
		gap: 24px;
		align-items: flex-end;
	}
	.brands {
		gap: 8px;
	}
	.size {
		flex-direction: column;
		gap: 6px;
	}
	.symbols {
		display: flex;
		flex-wrap: wrap;
		gap: 8px 16px;
	}
	.symbol {
		gap: 8px;
	}
	td small.note {
		display: block;
		margin-top: 4px;
		text-align: left;
		font-size: 13px;
		line-height: 18px;
	}
</style>
