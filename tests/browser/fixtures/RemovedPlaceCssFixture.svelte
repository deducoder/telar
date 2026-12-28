<script lang="ts">
	// A row next to the place it leaves when removed, drawn with the classes alone
	let { theme = 'light' }: { theme?: string } = $props();
</script>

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
</div>
