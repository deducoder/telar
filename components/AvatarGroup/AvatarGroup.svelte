<script lang="ts">
	import '../shared/hold.js';
	import Avatar from '../Avatar/Avatar.svelte';

	interface Props {
		/** The people, in order: the first ones are seen. */
		people: { name: string; src?: string }[];
		/** What a screen reader says of all of them, as "Participan 5 personas". */
		label: string;
		/** How many are seen before the count of the ones left; one at least. */
		max?: number;
		/** 32 in a row or a card, or 48. */
		size?: 'small' | 'default';
	}

	let { people, label, max = 3, size = 'default' }: Props = $props();

	const shown = $derived(people.slice(0, Math.max(1, Math.floor(max) || 1)));
	const left = $derived(people.length - shown.length);
</script>

{#if people.length}
	<span class={['t-avatars', size === 'small' && 't-avatars--small']} role="img" aria-label={label}>
		{#each shown as { name, src }, at (at)}<Avatar {name} {src} {size} decorative />{/each}
		{#if left > 0}<span class={['t-avatar', size === 'small' && 't-avatar--small']} aria-hidden="true">+{Math.min(left, 99)}</span>{/if}
	</span>
{/if}
