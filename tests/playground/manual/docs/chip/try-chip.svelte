<script lang="ts">
	import Chip from '../../../../../components/Chip/Chip.svelte';
	import Avatar from '../../../../../components/Avatar/Avatar.svelte';
	import Button from '../../../../../components/Button/Button.svelte';

	let { kind = 'filter', begins = '', pressed = false, ...props }: { kind?: string; begins?: string; pressed?: boolean; [prop: string]: any } = $props();
	let there = $state(true);
</script>

{#if kind === 'remove'}
	{#if there}
		{#if begins}
			<Chip {...props} removeLabel="Quitar {props.label}" onremove={() => (there = false)}>
				{#snippet start()}
					{#if begins === 'symbol'}
						<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M480-480q33 0 56.500-23.500T560-560q0-33-23.500-56.500T480-640q-33 0-56.500 23.500T400-560q0 33 23.500 56.500T480-480Zm0 294q122-112 181-203.500T720-552q0-109-69.500-178.500T480-800q-101 0-170.500 69.500T240-552q0 71 59 162.500T480-186Zm0 106Q319-217 239.500-334.500T160-552q0-150 96.500-239T480-880q127 0 223.500 89T800-552q0 100-79.500 217.500T480-80Zm0-480Z" /></svg>
					{:else}
						<Avatar name={props.label} decorative />
					{/if}
				{/snippet}
			</Chip>
		{:else}
			<Chip {...props} removeLabel="Quitar {props.label}" onremove={() => (there = false)} />
		{/if}
	{:else}
		<Button variant="text" onclick={() => (there = true)}>Volver a ponerlo</Button>
	{/if}
{:else}
	{#if begins}
		<Chip {...props} bind:pressed>
			{#snippet start()}
				{#if begins === 'symbol'}
					<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M480-480q33 0 56.500-23.500T560-560q0-33-23.500-56.500T480-640q-33 0-56.500 23.500T400-560q0 33 23.500 56.500T480-480Zm0 294q122-112 181-203.500T720-552q0-109-69.500-178.500T480-800q-101 0-170.500 69.500T240-552q0 71 59 162.500T480-186Zm0 106Q319-217 239.500-334.500T160-552q0-150 96.500-239T480-880q127 0 223.500 89T800-552q0 100-79.500 217.500T480-80Zm0-480Z" /></svg>
				{:else}
					<Avatar name={props.label} decorative />
				{/if}
			{/snippet}
		</Chip>
	{:else}
		<Chip {...props} bind:pressed />
	{/if}
{/if}
