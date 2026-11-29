<script lang="ts">
	import OptionGroup from '../../../../../../components/OptionGroup/OptionGroup.svelte';

	let color = $state('azul');
</script>

<OptionGroup
	kind="swatches"
	label="Color"
	bind:value={color}
	options={[
		{ value: 'azul', label: 'Azul', color: '#243e92' },
		{ value: 'verde', label: 'Verde', color: '#3d5a3a' },
		{ value: 'rojo', label: 'Rojo', color: '#a84123' },
		{ value: 'turquesa', label: 'Turquesa', color: '#0f5e63' },
		{ value: 'cafe', label: 'Café', color: '#6b3e26' },
		{ value: 'vino', label: 'Vino', color: '#8a1f3d' },
		{ value: 'morado', label: 'Morado', color: '#5b2e83' },
		{ value: 'ocre', label: 'Ocre', color: '#7a5200' }
	]}
/>
