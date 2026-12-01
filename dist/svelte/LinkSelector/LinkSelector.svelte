<script lang="ts">
	import '../shared/hold.js';

	interface Link {
		href: string;
		label: string;
	}

	interface Props {
		links: Link[];
		/** Index of the link of the page that is seen; without it no link is marked and there is no indicator. */
		current?: number;
		label: string;
	}

	let { links, current, label }: Props = $props();

	const marked = $derived(current !== undefined && current >= 0 && current < links.length ? current : undefined);
</script>

<nav aria-label={label}>
	<div class="t-seg" style="--segs:{links.length}{marked !== undefined ? `;--shown:${marked}` : ''}">
		{#if marked !== undefined}<span class="t-seg-ind"></span>{/if}
		{#each links as link, i}
			<a href={link.href} aria-current={i === marked ? 'page' : undefined}>{link.label}</a>
		{/each}
	</div>
</nav>
