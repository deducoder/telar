<script lang="ts">
	import ChangeLine from './ChangeLine.svelte';
	import type { ChangeVersion } from './changelog';

	let { lists }: { lists: ChangeVersion['lists'] } = $props();
</script>

{#each lists as list, at (at)}
	<!-- An h4, so the lists that repeat stay out of "On this page" -->
	<h4>{list.title}</h4>
	<ul class="items">
		{#each list.items as item, at (at)}
			<li>
				<ChangeLine line={item.text} />
				{#if item.details.length}
					<ul class="details">
						{#each item.details as detail, at (at)}
							<li><ChangeLine line={detail} /></li>
						{/each}
					</ul>
				{/if}
			</li>
		{/each}
	</ul>
{/each}

<style>
	/* Only the arrangement of Telar tokens: each change on its own tile, with what is told of it under it */
	h4 {
		margin: 24px 0 8px;
		font: 400 19px/26px var(--font-title);
	}
	.items {
		display: grid;
		gap: 8px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.items > li {
		min-width: 0;
		max-width: 720px;
		padding: 12px 16px;
		border-radius: var(--radius-card);
		background: var(--surface-alt);
	}
	.details {
		display: grid;
		gap: 4px;
		margin: 8px 0 0;
		padding: 0;
		list-style: none;
		color: var(--text-muted);
	}
</style>
