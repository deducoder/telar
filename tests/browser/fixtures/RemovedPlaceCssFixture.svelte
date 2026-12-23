<script lang="ts">
	// A row and a card next to the place each one leaves when removed, drawn with the classes alone
	let { theme = 'light' }: { theme?: string } = $props();
</script>

{#snippet card(name: string)}
	<span class="t-card-ph"><span class="ph t-img"></span><span class="t-card-tag"><span class="t-badge t-badge--accent">2x1</span></span></span>
	<h4>{name}</h4>
	<p class="t-card-desc">Descripción breve</p>
	<div class="t-card-foot-sell"><span class="t-card-price"><b>$18</b></span></div>
{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:flex;flex-direction:column;gap:8px">
	<div class="t-row" id="row"><span class="ph t-img t-img--thumb"></span><span>Elemento uno<small>Detalle breve</small></span></div>
	<div class="t-row t-removed" id="gap" role="status">
		<span class="ph t-img t-img--thumb"></span><span>Elemento dos<small>Detalle breve</small></span>
		<button type="button" class="t-btn t-btn--text t-btn--small t-removed-undo" id="undo" aria-label="Deshacer quitar Elemento dos">Deshacer</button>
	</div>
	<!-- A narrow list, where the name fits next to ⋮ but not next to Deshacer -->
	<div style="width:326px;display:flex;flex-direction:column;gap:8px">
		<div class="t-row" id="narrow-row"><span class="ph t-img t-img--thumb"></span><span>Elemento cuarenta<small>Detalle breve</small></span><button type="button" class="t-iconbtn" aria-label="Opciones de Elemento cuarenta">⋮</button></div>
		<div class="t-row t-removed" id="narrow-gap" role="status">
			<span class="ph t-img t-img--thumb"></span><span id="narrow-name">Elemento cuarenta<small>Detalle breve</small></span>
			<button type="button" class="t-btn t-btn--text t-btn--small t-removed-undo" aria-label="Deshacer quitar Elemento cuarenta">Deshacer</button>
		</div>
	</div>
	<div class="t-cardgrid">
		<div class="t-card t-card--photo t-card--sell" id="card">{@render card('Elemento uno')}</div>
		<div class="t-card t-card--photo t-card--sell t-removed" id="cardgap" role="status">
			{@render card('Elemento dos')}
			<span class="t-removed-over"><button type="button" class="t-btn t-btn--text t-btn--small t-removed-undo" id="cardundo" aria-label="Deshacer quitar Elemento dos">Deshacer</button></span>
		</div>
	</div>
</div>
