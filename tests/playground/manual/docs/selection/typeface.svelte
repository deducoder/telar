<script lang="ts">
	import OptionGroup from '../../../../../components/OptionGroup/OptionGroup.svelte';

	const faces = [
		{ value: 'serif', label: 'Serif', sample: 'Aa', font: 'var(--font-title)' },
		{ value: 'sans', label: 'Sans', sample: 'Aa', font: 'var(--font-text)' },
		{ value: 'mono', label: 'Mono', sample: 'Aa', font: 'var(--font-mono)' }
	];
	let face = $state('serif');
</script>

<div style="display:flex;flex-direction:column;gap:16px">
	<OptionGroup kind="tiles" label="Letra" options={faces} bind:value={face} />
	<p style="margin:0;font-family:{faces.find((one) => one.value === face)?.font}">Así se lee tu página con esta letra.</p>
</div>
