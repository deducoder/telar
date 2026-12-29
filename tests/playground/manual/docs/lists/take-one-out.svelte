<script lang="ts">
	import Avatar from '../../../../../components/Avatar/Avatar.svelte';
	import Button from '../../../../../components/Button/Button.svelte';
	import IconButton from '../../../../../components/IconButton/IconButton.svelte';
	import List from '../../../../../components/List/List.svelte';
	import ListItem from '../../../../../components/ListItem/ListItem.svelte';

	const CLOSE = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';
	const TEAM = ['Ana Ruiz', 'Luis Mora', 'Sara León'];
	let people = $state(TEAM);
</script>

{#if people.length}
	<List title="Participan">
		{#each people as person (person)}
			<ListItem label={person}>
				{#snippet start()}<Avatar name={person} size="small" decorative />{/snippet}
				{#snippet end()}
					<IconButton label="Quitar a {person}" variant="text" onclick={() => (people = people.filter((one) => one !== person))}>
						<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CLOSE} /></svg>
					</IconButton>
				{/snippet}
			</ListItem>
		{/each}
	</List>
{:else}
	<Button variant="text" onclick={() => (people = TEAM)}>Volver a ponerlos</Button>
{/if}
