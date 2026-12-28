<script lang="ts">
	import Select from '../../../../../components/Select/Select.svelte';

	let status = $state<string | null>('all');
	let order = $state<string | null>('newest');
</script>

<div style="display:flex;flex-wrap:wrap;gap:4px 8px">
	<Select
		compact
		label="Estado"
		options={[
			{ value: 'all', label: 'Todos los estados' },
			{ value: 'open', label: 'Abiertos' },
			{ value: 'closed', label: 'Cerrados' }
		]}
		bind:value={status}
	/>
	<Select
		compact
		label="Orden"
		options={[
			{ value: 'newest', label: 'Más recientes' },
			{ value: 'oldest', label: 'Más antiguos' },
			{ value: 'name', label: 'Por nombre' }
		]}
		bind:value={order}
	/>
</div>
