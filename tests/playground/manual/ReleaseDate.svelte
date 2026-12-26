<script lang="ts">
	import { dates } from './releases';

	/** The day a version was released, by its title in the changelog (`v0.14.0`), or that it is not released yet. */
	let { version }: { version: string } = $props();
	const written = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
	const date = $derived(dates[version]);
</script>

{#if date}<time data-when datetime={date}>{written.format(new Date(date))}</time>{:else}<span data-when>Por publicar</span>{/if}

<style>
	time,
	span {
		display: block;
		font: 400 13px/20px var(--font-text);
		color: var(--text-muted);
	}
</style>
