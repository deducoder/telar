<script lang="ts">
	import '../shared/hold.js';

	interface Props {
		/** The page that is open, from 1. One that does not exist is taken as the first or the last. */
		page: number;
		/** How many there are. With one there is nowhere to go, and nothing is drawn. */
		pages: number;
		/** The address of each page: each one is a link, so it can be shared and works without JavaScript. */
		href: (page: number) => string;
		/** What the pages are of, for a screen reader («Páginas de clientes»). */
		label: string;
		previousLabel: string;
		nextLabel: string;
		/** What a screen reader hears of a number («Página 4»). */
		pageLabel: (page: number) => string;
		/** What is read between the arrows where the numbers do not fit, as on a phone («Página 4 de 12»). */
		countLabel: (page: number, pages: number) => string;
	}

	let { page, pages, href, label, previousLabel, nextLabel, pageLabel, countLabel }: Props = $props();

	const PREVIOUS = 'M560-240 320-480l240-240 56 56-184 184 184 184-56 56Z';
	const NEXT = 'M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z';

	const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

	/** How many there are can come from a division: a last page that is not full counts as one. The open one can come from an address: with decimals it is the page it is in. What is not a number is the first page, or no pages. */
	const total = $derived(Number.isFinite(Number(pages)) ? Math.ceil(Number(pages)) : 0);
	const open = $derived(Math.min(Math.max(Math.floor(Number(page)) || 1, 1), total));
	/**
	 * Up to seven, all of them. With more, always seven places, counting the gaps, so previous and next stay where they were from one
	 * page to the next: near an end its five pages, and in the middle the open one with the ones beside it. A gap never hides a single page.
	 */
	const shown = $derived.by(() => {
		if (total <= 7) return range(1, total);
		if (open <= 4) return [...range(1, 5), total];
		if (open >= total - 3) return [1, ...range(total - 4, total)];
		return [1, ...range(open - 1, open + 1), total];
	});
</script>

{#snippet arrow(d: string)}<svg class="t-ico t-ico--20" viewBox="0 -960 960 960" aria-hidden="true"><path {d} /></svg>{/snippet}

<!-- Where there is no page to go to it is the same link with no address. It can still hold the focus of who has just used it, but Tab goes past it -->
{#snippet step(to: number, text: string, before: boolean)}
	{@const off = to < 1 || to > total}
	<a class="t-pagination-step" href={off ? undefined : href(to)} rel={before ? 'prev' : 'next'} role={off ? 'link' : undefined} aria-disabled={off ? 'true' : undefined} tabindex={off ? -1 : undefined}>
		{#if before}{@render arrow(PREVIOUS)}{/if}<span>{text}</span>{#if !before}{@render arrow(NEXT)}{/if}
	</a>
{/snippet}

{#if total > 1}
	<!-- One set of links for the two forms: the style shows the numbers or the count by the width of its place, also before JavaScript -->
	<nav class="t-pagination" aria-label={label}>
		<div class="t-pagination-row">
			{@render step(open - 1, previousLabel, true)}
			{#each shown as one, i (one)}
				{#if i > 0 && one - shown[i - 1] > 1}<span aria-hidden="true">…</span>{/if}
				<a href={href(one)} aria-label={pageLabel(one)} aria-current={one === open ? 'page' : undefined}>{one}</a>
			{/each}
			<span class="t-pagination-count" aria-live="polite">{countLabel(open, total)}</span>
			{@render step(open + 1, nextLabel, false)}
		</div>
	</nav>
{/if}
