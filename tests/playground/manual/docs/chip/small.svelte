<script lang="ts">
	import ChipGroup from '../../../../../components/ChipGroup/ChipGroup.svelte';
	import Chip from '../../../../../components/Chip/Chip.svelte';

	const filters = ['Activos', 'En pausa', 'Agotados', 'Con foto', 'Sin precio', 'Nuevos', 'Por encargo'];
</script>

<ChipGroup label="Filtrar" scroll>
	{#each filters as filter (filter)}
		<Chip label={filter} size="small" />
	{/each}
</ChipGroup>
