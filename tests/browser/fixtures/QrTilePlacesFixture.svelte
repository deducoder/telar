<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
	const places = { row: 'display:flex;gap:16px;height:300px', grid: 'display:grid;grid-template-columns:auto auto;height:300px' };
</script>

<!-- The two QR tiles where what is next to them is taller: a row and a grid, both of 300 -->
<div class="telar" data-theme={theme} style="padding:16px;display:flex;flex-direction:column;gap:16px">
	{#each Object.entries(places) as [id, style] (id)}
		<div {id} {style}>
			{#each ['', 't-qrtile--small'] as size (size)}
				<div class="t-qrtile {size}"><svg class="t-qr" viewBox="0 0 25 25" role="img" aria-label="QR"><path d="M0 0h25v25h-25z" /></svg></div>
			{/each}
		</div>
	{/each}
</div>
