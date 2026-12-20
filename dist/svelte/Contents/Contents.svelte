<script module lang="ts">
	export interface ContentsPage {
		title: string;
		href: string;
	}
	/** The pages of a section that go together, under the label of their family; with no label they go loose. */
	export interface ContentsGroup {
		label?: string;
		pages: ContentsPage[];
	}
	export interface ContentsSection {
		title: string;
		/** The page of the section itself: its name leads to it, and only its arrow folds. */
		href?: string;
		groups: ContentsGroup[];
	}
	/** A page on its own, as the start of the site, or a section that folds. */
	export type ContentsItem = ContentsPage | ContentsSection;
</script>

<script lang="ts">
	import '../shared/hold.js';
	import { tick, untrack } from 'svelte';

	interface Props {
		/** The name of the nav: "Documentación". */
		label: string;
		/** The loose pages and the sections, in their order. */
		items: ContentsItem[];
		/** The `href` of the page that is open: it is marked, and its section is open. */
		current?: string;
		/** The name of the arrow of a section that has its own page: "Páginas de Instalar". */
		openLabel?: (section: string) => string;
	}

	let { label, items, current, openLabel = (section) => section }: Props = $props();

	const CHEVRON = 'M480-345 240-585l56-56 184 184 184-184 56 56-240 240Z';
	const uid = $props.id();
	const isSection = (one: ContentsItem): one is ContentsSection => 'groups' in one;
	const pagesOf = (section: ContentsSection) => section.groups.flatMap((group) => group.pages);
	// Each section has its place among the sections, which its id and its header take
	const sections = $derived(items.filter(isSection));

	// One section is open at most, kept by its name, so a section the product adds or moves does not take its place: the one of the open
	// page, and the first while the open page is in none
	const sectionOf = (page: string | undefined) => (sections.find((section) => section.href === page || pagesOf(section).some((one) => one.href === page)) ?? sections[0])?.title;
	let shown = $state<string | undefined>(untrack(() => sectionOf(current)));
	// A product that opens another page without drawing the list again opens its section; what the person folded stays until then
	$effect.pre(() => {
		const page = current;
		untrack(() => (shown = sectionOf(page)));
	});
	let nav = $state<HTMLElement>();
	// The open page is brought into view in the box the list scrolls in, as it is drawn and when the product opens another page: clear
	// of the headers (its scroll-margin) and of what the box leaves out at its ends (its scroll-padding, as the part of a sheet the
	// screen hides). Only that box moves: a list that goes by with the page never moves the page. A font that arrives later can move
	// the list by a pixel, so it is looked at again once the fonts are in.
	$effect(() => {
		void current;
		const list = nav;
		if (!list) return;
		tick()
			.then(() => reveal(list))
			.then(() => document.fonts?.ready)
			.then(() => reveal(list));
	});
	function reveal(list: HTMLElement) {
		const page = list.querySelector<HTMLElement>('a[aria-current="page"]');
		let box = list.parentElement;
		while (box && box !== document.body && !/auto|scroll/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
		if (!page || !box || box === document.body) return;
		const room = getComputedStyle(box);
		const margin = getComputedStyle(page);
		const from = box.getBoundingClientRect().top + box.clientTop;
		const own = page.getBoundingClientRect();
		const above = own.top - parseFloat(margin.scrollMarginTop) - (from + (parseFloat(room.scrollPaddingTop) || 0));
		const below = own.bottom + parseFloat(margin.scrollMarginBottom) - (from + box.clientHeight - (parseFloat(room.scrollPaddingBottom) || 0));
		if (above < 0) box.scrollTop += Math.floor(above);
		else if (below > 0) box.scrollTop += Math.ceil(Math.min(below, above));
	}
	async function toggle(title: string, head: HTMLElement) {
		shown = shown === title ? undefined : title;
		if (shown !== title) return;
		await tick();
		// Opened while the other was read far down, its first pages would start behind the headers: they are brought into view under
		// them, which their scroll-margin leaves clear, in the box the list scrolls in or in the page
		head.nextElementSibling!.firstElementChild?.scrollIntoView({ block: 'nearest' });
	}
</script>

{#snippet chevron()}
	<svg class="t-ico t-contents-i" viewBox="0 -960 960 960" aria-hidden="true"><path d={CHEVRON} /></svg>
{/snippet}

{#snippet link(page: ContentsPage)}
	<a href={page.href} aria-current={page.href === current ? 'page' : undefined}>{page.title}</a>
{/snippet}

<nav bind:this={nav} class="t-contents" aria-label={label} style="--n:{sections.length}">
	{#each items as item (item)}
		{#if isSection(item)}
			{@const place = sections.indexOf(item)}
			{#if item.href}
				<!-- A section with its own page: the name leads to it, and the arrow beside it only folds -->
				<div class="t-contents-head" style="--i:{place}">
					<a href={item.href} aria-current={item.href === current ? 'page' : undefined}>{item.title}{' '}<i>{pagesOf(item).length}</i></a>
					<button type="button" class="t-contents-fold" aria-label={openLabel(item.title)} aria-expanded={shown === item.title} aria-controls="{uid}-{place}" onclick={(event) => toggle(item.title, event.currentTarget.parentElement!)}>
						{@render chevron()}
					</button>
				</div>
			{:else}
				<button type="button" class="t-contents-head" aria-expanded={shown === item.title} aria-controls="{uid}-{place}" style="--i:{place}" onclick={(event) => toggle(item.title, event.currentTarget)}>
					<span>{item.title}{' '}<i>{pagesOf(item).length}</i></span>
					{@render chevron()}
				</button>
			{/if}
			<!-- A section opens and closes at once: only its arrow turns -->
			<div id="{uid}-{place}" class="t-contents-level" style="--i:{place}" style:display={shown === item.title ? undefined : 'none'}>
				{#each item.groups as group, g (g)}
					{#if group.label}<span class="t-contents-group">{group.label}</span>{/if}
					{#each group.pages as page (page.href)}{@render link(page)}{/each}
				{/each}
			</div>
		{:else}
			{@render link(item)}
		{/if}
	{/each}
</nav>
