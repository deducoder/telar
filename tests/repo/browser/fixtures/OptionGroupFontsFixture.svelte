<script lang="ts">
	import OptionGroup from '../../../../components/OptionGroup/OptionGroup.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let face = $state('serif');
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:328px;display:flex;flex-direction:column;gap:16px">
	<div id="faces">
		<OptionGroup kind="tiles" label="Letra" bind:value={face} options={[
			{ value: 'serif', label: 'Clásica', sample: 'Aa', font: 'serif' },
			{ value: 'mono', label: 'Máquina', sample: 'Aa', font: 'monospace' },
			{ value: 'sans', label: 'Sencilla', sample: 'Aa', font: 'sans-serif' }
		]} />
	</div>
	<div id="plain">
		<OptionGroup kind="tiles" label="Tamaño" value="m" options={[
			{ value: 's', label: 'Chico', sample: 'Ch' },
			{ value: 'm', label: 'Mediano', sample: 'M' }
		]} />
	</div>
</div>
