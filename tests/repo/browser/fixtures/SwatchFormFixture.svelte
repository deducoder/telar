<script lang="ts">
	import OptionGroup from '../../../../components/OptionGroup/OptionGroup.svelte';
	// Swatches and tiles with a name in a form that is sent, as a page drawn by the server has them
	let { theme = 'light' }: { theme?: string } = $props();
	const colors = [
		{ value: 'red', label: 'Rojo', color: '#b3261e' },
		{ value: 'green', label: 'Verde', color: '#2e7d32' },
		{ value: 'blue', label: 'Azul', color: '#1e3a8a' }
	];
	const fonts = [
		{ value: 'serif', label: 'Serif', sample: 'Aa' },
		{ value: 'sans', label: 'Sans', sample: 'Aa' },
		{ value: 'mono', label: 'Mono', sample: 'Aa' }
	];
	let color = $state('green');
	let font = $state('serif');
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:360px;padding:16px">
	<form id="form" method="post" action="/save" style="display:flex;flex-direction:column;gap:24px">
		<div id="colors"><OptionGroup options={colors} bind:value={color} label="Color" kind="swatches" name="color" /></div>
		<div id="fonts"><OptionGroup options={fonts} bind:value={font} label="Letra" kind="tiles" name="font" /></div>
		<button type="submit" class="t-btn" id="send">Guardar</button>
	</form>
	<output id="color">{color}</output>
</div>
