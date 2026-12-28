<script lang="ts">
	import ChipGroup from '../../../../../components/ChipGroup/ChipGroup.svelte';
	import Chip from '../../../../../components/Chip/Chip.svelte';
	import Button from '../../../../../components/Button/Button.svelte';

	const TAGS = ['Café', 'Diseño', 'Pan', 'Oferta', 'Regalos'];

	let { kind = '', ...props }: { kind?: string; [prop: string]: any } = $props();
	let tags = $state(TAGS);
</script>

{#if kind === 'remove'}
	<ChipGroup {...props}>
		{#each tags as tag (tag)}
			<Chip label={tag} removeLabel="Quitar {tag}" onremove={() => (tags = tags.filter((one) => one !== tag))} />
		{/each}
	</ChipGroup>
	{#if !tags.length}
		<Button variant="text" onclick={() => (tags = TAGS)}>Volver a ponerlos</Button>
	{/if}
{:else}
	<ChipGroup {...props}>
		{#each TAGS as tag (tag)}
			<Chip label={tag} />
		{/each}
	</ChipGroup>
{/if}
