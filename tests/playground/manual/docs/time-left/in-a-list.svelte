<script lang="ts">
	import List from '../../../../../components/List/List.svelte';
	import ListItem from '../../../../../components/ListItem/ListItem.svelte';
	import TimeLeft from '../../../../../components/TimeLeft/TimeLeft.svelte';

	const rows = [
		{ label: 'Elemento uno', minutes: 40 },
		{ label: 'Elemento dos', minutes: 8 },
		{ label: 'Elemento tres', minutes: 0 }
	];
</script>

<div style="width:100%">
	<List label="Por atender">
		{#each rows as { label, minutes } (label)}
			<ListItem {label} detail="Sábados, 10:00">
				{#snippet end()}<TimeLeft {minutes} warnAt={15} label={(minutes) => `${minutes} min`} expiredLabel="Terminó" />{/snippet}
			</ListItem>
		{/each}
	</List>
</div>
