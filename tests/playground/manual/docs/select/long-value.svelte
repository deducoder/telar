<script lang="ts">
	import Select from '../../../../../components/Select/Select.svelte';

	let value = $state<string | null>('any');
</script>

<Select
	compact
	label="Avisar"
	options={[
		{ value: 'any', label: 'Cuando cambie algo en cualquiera de los lugares que sigo, de día o de noche' },
		{ value: 'day', label: 'Una vez al día' },
		{ value: 'never', label: 'Nunca' }
	]}
	bind:value
/>
