<script module lang="ts">
	export const page = { title: 'Iconography', group: 'Foundations', family: 'Forma y movimiento', order: 11 };
</script>

<script lang="ts">
	import FoundationPage from '../../foundations/FoundationPage.svelte';
	import See from '../../foundations/See.svelte';
	import Modes from '../../Modes.svelte';
	import { baseSet, brandMarks } from '../../icons/icons';
	import { STATUS_SYMBOLS, type Status, type StatusTone } from '../../../../../components/shared/status';

	const statusNames: Record<Status, string> = { done: 'Hecho', running: 'En curso', waiting: 'En espera', scheduled: 'Programado', paused: 'En pausa', failed: 'Falló', attention: 'Requiere atención', disabled: 'Desactivado' };
	const statuses = (Object.keys(STATUS_SYMBOLS) as Status[]).map((status) => ({ status, name: statusNames[status], ...STATUS_SYMBOLS[status] }));

	const tones: { tone: StatusTone; says: string; statuses: string }[] = (
		[
			['success', 'Salió bien.'],
			['info', 'Algo que conviene saber.'],
			['warning', 'Hay que poner cuidado.'],
			['danger', 'Falló o se pierde algo.'],
			['muted', 'Sin urgencia.']
		] as const
	).map(([tone, says]) => ({ tone, says, statuses: statuses.filter((one) => one.tone === tone).map((one) => one.name).join(', ') }));
	const inkOf = (tone: StatusTone) => (tone === 'muted' ? 'var(--text-muted)' : `var(--${tone})`);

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
		{ key: 'status', meaning: 'Éxito · información · advertencia · error', symbols: ['check_circle', 'info', 'error', 'cancel'], note: 'Material Symbols llama error al círculo con «!». En Telar siempre es aviso; el error es el tache, cancel.' }
	];
	const path = (name: string) => baseSet.find((icon) => icon.name === name)!.d;
</script>

{#snippet glyph(d: string, size?: 20 | 16 | 22 | 24)}
	<svg class="t-ico" style={size ? `width:${size}px;height:${size}px` : undefined} viewBox="0 -960 960 960" aria-hidden="true"><path {d} /></svg>
{/snippet}

<FoundationPage lede="Material Symbols Outlined, peso 400, en todos los productos. Un solo estilo: nada de iconos dibujados a mano, salvo tres formas de estado que Material no tiene (en curso, en espera y en pausa). Este es el set base; un producto agrega los suyos de la misma familia.">
	<section data-section="base-set">
		<h2>Base set</h2>
		<ul class="icons" data-example="base-set">
			{#each baseSet as icon (icon.name)}
				<li>{@render glyph(icon.d)}<small>{icon.name}</small></li>
			{/each}
		</ul>
	</section>

	<section data-section="sizes">
		<h2>Sizes</h2>
		<div class="grid">
			{#each sizes as one (one.size)}
				<article class="card" data-size={one.size}>
					<div class="well demo">{@render glyph(path('info'), one.size as 16 | 20 | 22 | 24)}</div>
					<div class="about">
						<b>{one.size} px</b>
						<dl>
							<dt>Junto a</dt><dd>{one.next}</dd>
							<dt>Dónde</dt><dd>{one.where}</dd>
						</dl>
					</div>
				</article>
			{/each}
		</div>
	</section>

	<section data-section="meanings">
		<h2>One symbol per meaning</h2>
		<ul class="meanings">
			{#each meanings as one (one.key)}
				<li data-meaning={one.key}>
					<span class="drawn">
						{#each one.symbols as name (name)}{@render glyph(path(name))}{/each}
					</span>
					<span class="said">
						<b>{one.meaning}</b>
						<span class="names">{#each one.symbols as name (name)}<code>{name}</code>{/each}</span>
						{#if one.note}<span class="note">{one.note}</span>{/if}
					</span>
				</li>
			{/each}
		</ul>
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

	<section data-section="status-symbols">
		<h2>Status symbols</h2>
		<p>Ocho estados con un símbolo en contorno, del mismo tamaño y grosor: el del badge, el compacto y el del notice y el toast de ese estado. La forma dice el estado y el color lo refuerza. Cinco son Material Symbols; tres se dibujan con el mismo trazo porque Material no tiene una forma equivalente clara.</p>
		<ul class="meanings">
			{#each statuses as one (one.status)}
				<li data-status={one.status} data-source={one.source} data-tone={one.tone}>
					<span class="drawn" style:color={inkOf(one.tone)}>
						<svg class="t-ico" viewBox={one.viewBox} aria-hidden="true">
							{#each one.shapes as { tag, ...attrs }, at (at)}<svelte:element this={tag} {...attrs} />{/each}
						</svg>
					</span>
					<span class="said">
						<b>{one.name}</b>
						<span class="names"><code>{one.form}</code></span>
						<span class="note">{one.source === 'material' ? 'Material Symbols' : 'Dibujado con el mismo trazo'} · tono {one.tone}</span>
					</span>
				</li>
			{/each}
		</ul>
		<p class="note">Los tonos son cinco, los mismos en todas las piezas. El estado dice qué pasa con algo; el tono, qué tan bueno o grave es.</p>
		<ul class="meanings">
			{#each tones as one (one.tone)}
				<li data-tone={one.tone}>
					<span class="drawn" style:color={inkOf(one.tone)}><svg class="t-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" /></svg></span>
					<span class="said">
						<b>{one.tone}</b>
						<span>{one.says}</span>
						<span class="note">{one.statuses}</span>
					</span>
				</li>
			{/each}
		</ul>
		<ol class="rules">
			<li><b>Estado o tono</b><span>Si la pieza habla de algo que avanza o cambia, recibe <code>status</code> y el tono sale solo, como <code>Badge</code>. Si solo da un mensaje, recibe <code>tone</code>, como <code>Notice</code>, <code>Toast</code> y <code>t-statehead</code>.</span></li>
			<li><b>Nunca solo el color</b><span>Un estado siempre lleva su símbolo o su nombre.</span></li>
			<li><b>Aviso y error</b><span>El círculo con «!» siempre es aviso; el error es el tache.</span></li>
			<li><b>Lo que no es un estado</b><span><code>neutral</code>, <code>accent</code> y <code>draft</code> de <code>Badge</code> son etiquetas. El error de un campo es el texto del error, y se pinta con <code>danger</code>. Un botón que borra es una acción.</span></li>
		</ol>
	</section>

	<section data-section="rules">
		<h2>Rules</h2>
		<ol class="rules">
			<li><b>El color del texto</b><span>De Google Fonts, <code>viewBox="0 -960 960 960"</code> y <code>fill="currentColor"</code>: el icono toma el color del texto.</span></li>
			<li><b>Con la primera línea</b><span>El icono se centra con la primera línea del texto, no con el bloque.</span></li>
			<li><b>Marcas de redes</b><span>Logos de redes van con su forma de marca, pero con la medida de Material: el glifo ocupa el área viva de 20 en una caja de 24 (<code>viewBox</code> 0 0 24 24 y 2 px de padding en <code>.t-ico--brand</code>, también dentro de <code>.t-icircle</code>). Solo tres (whatsapp, instagram, facebook, de simple-icons), en un solo color. Van como botón de icono con <code>aria-label</code> que nombra la red y el dueño ("Instagram de Negocio") o como icono de una fila con círculo; fuera de eso, basta el texto.</span></li>
			<li><b>Sin emoji</b><span>Sin emoji. Un icono va en un círculo de color solo en las piezas que lo definen, siempre con el tinte del acento: state head (48, 07), fila bloqueada (40, 04d) y línea con icono (<code>t-icircle</code>, 40).</span></li>
			<li><b>Estados de flujo</b><span>Estados de flujo: enviado <code>mark_email_read</code>, enlace vencido <code>link_off</code>, desactivado <code>block</code>, sin conexión <code>cloud_off</code>.</span></li>
			<li><b>Historial y lealtad</b><span>Historial propio: <code>receipt_long</code>. Tarjeta de sellos: <code>loyalty</code>; su regalo: <code>redeem</code>. Promociones: <code>sell</code>.</span></li>
		</ol>
		<See items={[{ what: 'Un botón solo de icono: su nombre y su área', path: 'foundations/accessibility', where: 'Accessibility' }]} />
	</section>
</FoundationPage>

<style>
	ul.icons,
	.meanings {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.icons {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(88px, 1fr));
		gap: 8px;
	}
	.icons li {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
		min-width: 0;
		padding: 12px 4px;
		border-radius: var(--radius-card);
		background: var(--surface-alt);
	}
	.icons small {
		font: 400 11px/14px var(--font-mono);
		color: var(--text-muted);
		max-width: 100%;
		overflow-wrap: anywhere;
		text-align: center;
	}
	.demo {
		display: flex;
		justify-content: center;
		padding: 24px;
	}
	.about {
		--label: 64px;
	}
	.meanings li {
		display: grid;
		grid-template-columns: 72px minmax(0, 1fr);
		gap: 12px;
		padding: 12px 0;
		border-bottom: 1px solid var(--line);
	}
	.drawn {
		display: flex;
		flex-wrap: wrap;
		place-content: center;
		gap: 4px;
		padding: 8px;
		border-radius: var(--radius-card);
		background: var(--surface-alt);
	}
	.said {
		display: grid;
		gap: 4px;
		align-content: center;
		min-width: 0;
		font: 400 14px/20px var(--font-text);
	}
	.said b {
		font-weight: 500;
	}
	.names {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 12px;
	}
	.names,
	.note {
		color: var(--text-muted);
	}
	.brands {
		display: flex;
		gap: 8px;
		align-items: flex-end;
	}
</style>
