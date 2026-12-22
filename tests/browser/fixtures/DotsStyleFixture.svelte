<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<!-- A full-width row that slides one card at a time, with its position dots under it: class markup only -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px">
	<div class="t-cardrow t-cardrow--full" id="row">
		{#each [1, 2, 3] as n (n)}<div class="card" style="height:120px;background:var(--surface-alt)">Tarjeta {n}</div>{/each}
	</div>
	<div class="t-dots" id="dots" aria-hidden="true"><span aria-current="true"></span><span></span><span></span></div>
</div>
