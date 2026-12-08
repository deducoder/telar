<script lang="ts">
	import SecondLanguageList from '../../../../components/SecondLanguageList/SecondLanguageList.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	const source = [
		{ id: 'a', name: 'Chico' },
		{ id: 'b', name: 'Mediano' }
	];
	let values = $state<Record<string, string>>({ a: 'Small' });
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px">
	<section class="t-section" style="width:328px">
		<SecondLanguageList {source} bind:values label="Nombre en inglés" errors={{ b: 'falta el nombre' }} errorLine={(position, text) => `Fila ${position}: ${text}`} />
	</section>
</div>
