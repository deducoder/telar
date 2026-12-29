<script lang="ts">
	import { tick } from 'svelte';
	import Avatar from '../../../../../components/Avatar/Avatar.svelte';
	import Button from '../../../../../components/Button/Button.svelte';
	import IconButton from '../../../../../components/IconButton/IconButton.svelte';
	import List from '../../../../../components/List/List.svelte';
	import ListItem from '../../../../../components/ListItem/ListItem.svelte';

	const CLOSE = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';
	const TEAM = ['Ana Ruiz', 'Luis Mora', 'Sara León'];
	let people = $state(TEAM);
	let box = $state<HTMLElement>();

	/** The button that was used is gone: the focus goes on to the next one, or to the one that is left. */
	async function change(next: string[], at = 0) {
		people = next;
		await tick();
		const left = box?.querySelectorAll('button') ?? [];
		left[Math.min(at, left.length - 1)]?.focus();
	}
</script>

<div bind:this={box}>
	{#if people.length}
		<List title="Participan">
			{#each people as person, at (person)}
				<ListItem label={person}>
					{#snippet start()}<Avatar name={person} size="small" decorative />{/snippet}
					{#snippet end()}
						<IconButton label="Quitar a {person}" variant="text" onclick={() => change(people.filter((one) => one !== person), at)}>
							<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CLOSE} /></svg>
						</IconButton>
					{/snippet}
				</ListItem>
			{/each}
		</List>
	{:else}
		<Button variant="text" onclick={() => change(TEAM)}>Volver a ponerlos</Button>
	{/if}
</div>
