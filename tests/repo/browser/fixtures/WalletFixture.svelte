<script lang="ts">
	import WalletButton from '../../../../components/WalletButton/WalletButton.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	const svg = (fill: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="160" height="48"><rect width="160" height="48" rx="24" fill="${fill}"/></svg>`)}`;
	const images = { es: { light: svg('#000'), dark: svg('#fff') } };
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:328px;padding:16px">
	<div id="box" style="height:200px;border:1px solid var(--line)"></div>
	<WalletButton href="#wallet" label="Agregar a Google Wallet" {images} language="es" />
</div>
