<script module lang="ts">
	export interface Breadcrumb {
		label: string;
		href: string;
	}

	/** The levels a route shows: the last four, with the page itself. The first ones leave, since the navigation of the product leads to them. */
	export const shownLevels = <Level,>(items: Level[]): Level[] => items.slice(-4);
</script>

<script lang="ts">
	import '../shared/hold.js';

	interface Props {
		/** Every level of the product down to this page, in order: the last one is the page itself. It is the structure of the product, not the way the person came. */
		items: Breadcrumb[];
		/** The name of the nav, for a screen reader: "Dónde estás". */
		label: string;
	}

	let { items, label }: Props = $props();

	/** A level is the same one while it keeps its place in the product and its name: that is what is seen. */
	const levels = $derived(shownLevels(items.map((one, place) => ({ ...one, key: `${place} ${one.label}` }))));
</script>

{#if levels.length}
	<nav class="t-crumbs" aria-label={label}>
		<ol>
			{#each levels as one, i (one.key)}
				{#if i === levels.length - 1}
					<li data-label={one.label}><span aria-current="page"><span>{one.label}</span></span></li>
				{:else}
					<li><a href={one.href}>{one.label}</a><span class="t-crumbs-sep" aria-hidden="true">/</span></li>
				{/if}
			{/each}
		</ol>
	</nav>
{/if}
