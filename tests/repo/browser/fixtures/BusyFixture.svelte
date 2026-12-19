<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:328px;padding:16px;display:flex;flex-direction:column;gap:16px">
	<button type="button" id="rest" class="t-btn t-btn--primary t-btn--block">Guardar</button>
	<button type="button" id="busy" class="t-btn t-btn--primary t-btn--block is-busy" aria-busy="true" aria-disabled="true"><span class="t-spin" aria-hidden="true"></span>Guardando</button>
	<span id="skel" class="t-skel t-skel--line"></span>
</div>
