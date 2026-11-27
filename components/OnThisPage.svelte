<script module lang="ts">
	export interface PageSection {
		/** The `id` of the heading of the section in the page. */
		id: string;
		title: string;
		/** A section inside another one: it goes indented. */
		sub?: boolean;
	}
</script>

<script lang="ts">
	import { tick } from 'svelte';
	import Sheet from './Sheet.svelte';
	import { visibleIndex } from './on-this-page';

	interface Props {
		sections: PageSection[];
		/** "En esta página": the heading of the rail, the name of the nav, the line of the row and the title of the sheet. */
		label: string;
		/** The name of the close button of the sheet. */
		closeLabel: string;
		/** A phone: a row that says where you are and opens the list in a sheet, instead of the rail. */
		compact?: boolean;
		/** A bar that says the section on screen, which one it is of all of them and how far the person is. It stands for the rail and the row. */
		progress?: boolean;
		/** The position among the sections, sub-sections counted ("5 de 10"). The bar needs it. */
		position?: (n: number, total: number) => string;
		/** The `id` of the section on screen, kept by the component while the page scrolls. */
		current?: string;
	}

	let { sections, label, closeLabel, compact = false, progress = false, position, current = $bindable() }: Props = $props();

	const LIST = 'M120-200v-80h720v80H120Zm0-240v-80h720v80H120Zm0-240v-80h720v80H120Z';
	const CHEVRON = 'M480-345 240-585l56-56 184 184 184-184 56 56-240 240Z';

	let open = $state(false);
	const marked = $derived(sections.find((one) => one.id === current) ?? sections[0]);
	const at = $derived(sections.indexOf(marked));

	const target = (id: string) => document.getElementById(id);

	/** Marks the section that is on screen, from where the headings are now. */
	function follow() {
		const found = sections.map((one) => ({ one, node: target(one.id) })).filter((entry): entry is { one: PageSection; node: HTMLElement } => entry.node !== null);
		if (found.length === 0) return;
		const starts = found.map(({ node }) => node.getBoundingClientRect().top - (parseFloat(getComputedStyle(node).scrollMarginTop) || 0));
		const root = document.documentElement;
		const atEnd = window.scrollY > 0 && window.innerHeight + window.scrollY >= root.scrollHeight - 1;
		current = found[visibleIndex(starts, atEnd)].one.id;
	}

	function scrollTo(id: string, instant: boolean) {
		const calm = instant || matchMedia('(prefers-reduced-motion: reduce)').matches;
		target(id)?.scrollIntoView({ block: 'start', behavior: calm ? 'instant' : 'smooth' });
	}

	async function jump(event: Event, id: string) {
		event.preventDefault();
		current = id;
		if (compact) {
			// The sheet leaves and gives the focus back to the row before the page moves, or that focus would pull the page back
			open = false;
			await tick();
			await tick();
		}
		scrollTo(id, false);
		history.replaceState(history.state, '', `#${encodeURIComponent(id)}`);
	}

	$effect(() => {
		// The sections are read again when the list changes
		void sections;
		follow();
		window.addEventListener('scroll', follow, { passive: true });
		window.addEventListener('resize', follow);
		return () => {
			window.removeEventListener('scroll', follow);
			window.removeEventListener('resize', follow);
		};
	});

	// An address that names a section opens the page there, once, as soon as the heading is in the page
	let arrived = false;
	$effect(() => {
		if (arrived) return;
		const id = decodeURIComponent(location.hash.slice(1));
		if (!id || !sections.some((one) => one.id === id) || !target(id)) return;
		arrived = true;
		current = id;
		scrollTo(id, true);
	});
</script>

{#snippet list(sheet: boolean)}
	<nav class="t-toc" class:t-toc--sheet={sheet} aria-label={label}>
		{#if !sheet}<span class="t-toc-h">{label}</span>{/if}
		{#each sections as one (one.id)}
			<a href="#{encodeURIComponent(one.id)}" class:t-toc-sub={one.sub} aria-current={one.id === marked?.id ? 'true' : undefined} onclick={(event) => jump(event, one.id)}>{one.title}</a>
		{/each}
	</nav>
{/snippet}

{#if progress}
	<nav class="t-tocbar" aria-label={label}>
		<div class="t-tocbar-line">
			<div class="t-tocbar-name"><span><b>{marked?.title}</b><small>{position?.(at + 1, sections.length)}</small></span></div>
		</div>
		<div class="t-tocbar-segs" aria-hidden="true">
			{#each sections as one, index (one.id)}<i class:is-on={index <= at}></i>{/each}
		</div>
	</nav>
{:else if compact}
	<button type="button" class="t-tocrow" aria-haspopup="dialog" onclick={() => (open = true)}>
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={LIST} /></svg>
		<span>{label}{#if marked}<b>{marked.title}</b>{/if}</span>
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CHEVRON} /></svg>
	</button>
	<Sheet bind:open title={label} {closeLabel}>
		{@render list(true)}
	</Sheet>
{:else}
	{@render list(false)}
{/if}
