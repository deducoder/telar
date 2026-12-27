<script lang="ts">
	import OptionGroup from '../../../components/OptionGroup/OptionGroup.svelte';
	let { theme = 'light' }: { theme?: string } = $props();
	const plans = [
		{ value: 'a', label: 'Mensual' },
		{ value: 'b', label: 'Anual' },
		{ value: 'c', label: 'Único' }
	];
	let plan = $state('b');
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:360px;padding:16px">
	<form id="form" method="post" action="/save" style="display:flex;flex-direction:column;gap:24px">
		<div class="t-field" id="seg"><span class="t-label">Plan</span><OptionGroup options={plans} bind:value={plan} label="Plan" name="plan" /></div>
		<button type="submit" class="t-btn" id="send">Guardar</button>
	</form>
</div>
