<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:328px;padding:16px;display:flex;flex-direction:column;gap:16px">
	<button type="button" id="rest" class="t-btn t-btn--primary t-btn--block">Guardar</button>
	<button type="button" id="busy" class="t-btn t-btn--primary t-btn--block is-busy" aria-busy="true" aria-disabled="true"><span class="t-spin" aria-hidden="true"></span>Guardando</button>
	<button type="button" id="busy-small" class="t-btn t-btn--secondary t-btn--small is-busy" aria-busy="true" aria-disabled="true" style="align-self:flex-start"><span class="t-spin" aria-hidden="true"></span>Aceptando</button>
	<div class="t-place"><button type="button" id="busy-place" class="t-btn t-btn--secondary is-busy" aria-busy="true" aria-disabled="true"><span class="t-spin" aria-hidden="true"></span>Llamando</button></div>
	<span id="skel" class="t-skel t-skel--line"></span>
</div>
