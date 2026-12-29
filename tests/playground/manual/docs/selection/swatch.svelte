<script lang="ts">
	import OptionGroup from '../../../../../components/OptionGroup/OptionGroup.svelte';

	const colors = [
		{ value: 'azul', label: 'Azul', color: '#243e92' },
		{ value: 'verde', label: 'Verde', color: '#3d5a3a' },
		{ value: 'rojo', label: 'Rojo', color: '#a84123' },
		{ value: 'turquesa', label: 'Turquesa', color: '#0f5e63' },
		{ value: 'cafe', label: 'Café', color: '#6b3e26' },
		{ value: 'vino', label: 'Vino', color: '#8a1f3d' },
		{ value: 'morado', label: 'Morado', color: '#5b2e83' },
		{ value: 'ocre', label: 'Ocre', color: '#7a5200' }
	];
	let color = $state('azul');
</script>

<div class="t-field">
	<span class="t-label">Color: {colors.find((one) => one.value === color)?.label}</span>
	<OptionGroup kind="swatches" label="Color" options={colors} bind:value={color} />
</div>
