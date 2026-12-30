<script module lang="ts">
	export const page = { title: 'Statuses', group: 'Foundations', family: 'Forma y movimiento', order: 12 };
</script>

<script lang="ts">
	import FoundationPage from '../../foundations/FoundationPage.svelte';
	import See from '../../foundations/See.svelte';
	import { statusNames } from '../../statuses';
	import { STATUS_SYMBOLS, type Status, type StatusTone } from '../../../../../components/shared/status';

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
</script>

<FoundationPage lede="Ocho estados con un símbolo en contorno, del mismo tamaño y grosor: el del badge, el compacto y el del notice y el toast de ese estado. La forma dice el estado y el color lo refuerza. Cinco son Material Symbols; tres se dibujan con el mismo trazo porque Material no tiene una forma equivalente clara.">
	<section data-section="status-symbols">
		<h2>Status symbols</h2>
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
	</section>

	<section data-section="tones">
		<h2>Tones</h2>
		<p>Los tonos son cinco, los mismos en todas las piezas. El estado dice qué pasa con algo; el tono, qué tan bueno o grave es.</p>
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
	</section>

	<section data-section="rules">
		<h2>Rules</h2>
		<ol class="rules">
			<li><b>Estado o tono</b><span>Si la pieza habla de algo que avanza o cambia, recibe <code>status</code> y el tono sale solo, como <code>Badge</code>. Si solo da un mensaje, recibe <code>tone</code>, como <code>Notice</code>, <code>Toast</code> y <code>t-statehead</code>.</span></li>
			<li><b>Nunca solo el color</b><span>Un estado siempre lleva su símbolo o su nombre.</span></li>
			<li><b>Aviso y error</b><span>El círculo con «!» siempre es aviso; el error es el tache.</span></li>
			<li><b>Lo que no es un estado</b><span><code>neutral</code>, <code>accent</code> y <code>draft</code> de <code>Badge</code> son etiquetas. El error de un campo es el texto del error, y se pinta con <code>danger</code>. Un botón que borra es una acción.</span></li>
		</ol>
		<See items={[{ what: 'Cómo responde una pieza al tocarla', path: 'foundations/states', where: 'States' }]} />
	</section>
</FoundationPage>
