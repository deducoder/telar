<script lang="ts">
	import ChipGroup from '../../../../../components/ChipGroup/ChipGroup.svelte';
	import Chip from '../../../../../components/Chip/Chip.svelte';

	const items = [
		{ title: 'Elemento uno', state: 'Activos' },
		{ title: 'Elemento dos', state: 'En pausa' },
		{ title: 'Elemento tres', state: 'Activos' },
		{ title: 'Elemento cuatro', state: 'Agotados' }
	];
	let filters = $state([
		{ label: 'Activos', on: true },
		{ label: 'En pausa', on: false },
		{ label: 'Agotados', on: false }
	]);
	const chosen = $derived(filters.filter((one) => one.on).map((one) => one.label));
	const seen = $derived(items.filter((one) => !chosen.length || chosen.includes(one.state)));
</script>

<div class="t-stack">
	<ChipGroup label="Filtrar">
		{#each filters as filter (filter.label)}
			<Chip label={filter.label} count={items.filter((one) => one.state === filter.label).length} bind:pressed={filter.on} />
		{/each}
	</ChipGroup>
	{#each seen as item (item.title)}
		<div class="t-row"><span>{item.title}<small>{item.state}</small></span></div>
	{/each}
</div>
