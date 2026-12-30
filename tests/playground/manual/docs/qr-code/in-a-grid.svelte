<script lang="ts">
	import QrCode from '../../../../../components/QrCode/QrCode.svelte';

	const all = ['uno', 'dos', 'tres', 'cuatro'];
</script>

<div style="display:grid;grid-template-columns:repeat(auto-fit,160px);justify-content:center;gap:16px;max-width:336px;margin-inline:auto">
	{#each all as name (name)}
		<figure style="margin:0;display:flex;flex-direction:column;gap:8px">
			<QrCode size="small" value="https://ejemplo.com/{name}" label="Código QR que abre el elemento {name}" />
			<figcaption class="t-help">Elemento {name}</figcaption>
		</figure>
	{/each}
</div>
