<script lang="ts">
	import OptionGroup from '../../../../../components/OptionGroup/OptionGroup.svelte';

	let billing = $state('monthly');
	let size = $state('m');
</script>

<form class="w328" style="display:flex;flex-direction:column;gap:20px" onsubmit={(event) => event.preventDefault()}>
	<div class="t-field">
		<span class="t-label">Cobro</span>
		<OptionGroup
			label="Cobro"
			name="cobro"
			bind:value={billing}
			options={[
				{ value: 'monthly', label: 'Mensual' },
				{ value: 'yearly', label: 'Anual' }
			]}
		/>
	</div>
	<div class="t-field">
		<span class="t-label">Tamaño</span>
		<OptionGroup
			label="Tamaño"
			name="tamano"
			bind:value={size}
			options={[
				{ value: 's', label: 'Chico' },
				{ value: 'm', label: 'Mediano' },
				{ value: 'l', label: 'Grande' }
			]}
		/>
	</div>
</form>

<style>
	.w328{ max-width:328px}
</style>
