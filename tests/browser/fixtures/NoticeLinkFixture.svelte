<script lang="ts">
	import Notice from '../../../components/Notice/Notice.svelte';

	// Notices whose action leaves the page: one that opens apart, and one that tells the product it was used and goes on.
	let { theme = 'light' }: { theme?: string } = $props();
	const counter = window as unknown as { __used: number };
	counter.__used = 0;
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:flex;flex-direction:column;gap:16px;width:358px">
	<div id="apart"><Notice tone="info" title="Lee las condiciones" href="?apart" target="_blank" /></div>
	<div id="used"><Notice tone="info" title="Ver el cambio" href="#cambio" onactivate={() => counter.__used++} /></div>
</div>
