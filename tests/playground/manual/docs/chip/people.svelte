<script lang="ts">
	import ChipGroup from '../../../../../components/ChipGroup/ChipGroup.svelte';
	import Chip from '../../../../../components/Chip/Chip.svelte';
	import Avatar from '../../../../../components/Avatar/Avatar.svelte';

	let people = $state(['Ana Ruiz', 'Luis Mora', 'Sara León']);
</script>

<ChipGroup label="Participan">
	{#each people as person (person)}
		<Chip label={person} removeLabel="Quitar {person}" onremove={() => (people = people.filter((one) => one !== person))}>
			{#snippet start()}<Avatar name={person} decorative />{/snippet}
		</Chip>
	{/each}
</ChipGroup>
