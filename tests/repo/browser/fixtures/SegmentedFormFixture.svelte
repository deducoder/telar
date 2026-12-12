<script lang="ts">
	import OptionGroup from '../../../../components/OptionGroup/OptionGroup.svelte';
	let { theme = 'light' }: { theme?: string } = $props();
	const plans = [
		{ value: 'a', label: 'Mensual' },
		{ value: 'b', label: 'Anual' },
		{ value: 'c', label: 'Único' }
	];
	const rows = [
		{ value: 'a', label: 'Envío', trailing: '$50' },
		{ value: 'b', label: 'Recoger', disabled: true, reason: 'Cerrado hoy' }
	];
	let plan = $state('b');
	let how = $state('a');
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:360px;padding:16px">
	<form id="form" method="post" action="/save" style="display:flex;flex-direction:column;gap:24px">
		<div class="t-field" id="seg"><span class="t-label">Plan</span><OptionGroup options={plans} bind:value={plan} label="Plan" name="plan" /></div>
		<div id="rows"><OptionGroup options={rows} bind:value={how} label="Entrega" kind="rows" name="how" /></div>
		<button type="submit" class="t-btn" id="send">Guardar</button>
	</form>
</div>
