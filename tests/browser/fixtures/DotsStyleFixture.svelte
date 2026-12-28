<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<!-- A row of the product that slides one card at a time, with the position dots under it: class markup only -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px">
	<div class="slides" id="row">
		{#each [1, 2, 3] as n (n)}<div class="card" style="height:120px;background:var(--surface-alt)">Tarjeta {n}</div>{/each}
	</div>
	<div class="t-dots" id="dots" aria-hidden="true"><span aria-current="true"></span><span></span><span></span></div>
</div>

<style>
	/* The row is of the product: Telar draws only its dots */
	.slides { display: flex; gap: 32px; overflow-x: auto; }
	.slides > * { flex: none; width: 100%; }
</style>
