<script module lang="ts">
	export interface ContentsPage {
		title: string;
		href: string;
	}
	/** The pages of a section that go together. With a label they fold under it, and the name of the section stays fixed over its groups. */
	export interface ContentsGroup {
		label?: string;
		pages: ContentsPage[];
	}
	export interface ContentsSection {
		title: string;
		/** The page of the section itself: its name leads to it. */
		href?: string;
		groups: ContentsGroup[];
	}
	/** A page on its own, as the start of the site, or a section. */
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
		/** The `href` of the page that is open: it is marked, and its group is open. */
		current?: string;
		/** The name of the arrow of a section that has its own page: "Páginas de Instalar". */
		openLabel?: (section: string) => string;
	}

	let { label, items, current, openLabel = (section) => section }: Props = $props();

	const CHEVRON = 'M480-345 240-585l56-56 184 184 184-184 56 56-240 240Z';
	const uid = $props.id();
	const isSection = (one: ContentsItem): one is ContentsSection => 'groups' in one;
	const pagesOf = (section: ContentsSection) => section.groups.flatMap((group) => group.pages);
	// A section whose groups have a name shows them as rows that fold, under its own; one whose groups have none is a row that folds
	const hasGroups = (section: ContentsSection) => section.groups.some((group) => group.label);
	// What folds is known by its name, with the one of its section before it, so what the product adds or moves does not take its place
	const keyOf = (section: ContentsSection, group?: ContentsGroup) => JSON.stringify([section.title, group?.label]);

	// One group is open at most: the one of the open page, and none while the open page is in none
	function groupOf(page: string | undefined) {
		for (const section of items.filter(isSection)) {
			const holds = (one: ContentsGroup) => one.pages.some((own) => own.href === page);
			if (hasGroups(section)) {
				const group = section.groups.find((one) => one.label && holds(one));
				if (group) return keyOf(section, group);
			} else if (page !== undefined && (section.href === page || section.groups.some(holds))) return keyOf(section);
		}
	}
	let shown = $state<string | undefined>(untrack(() => groupOf(current)));
	// A product that opens another page without drawing the list again opens its group; what the person folded stays until then
	$effect.pre(() => {
		const page = current;
		untrack(() => (shown = groupOf(page)));
	});
	let nav = $state<HTMLElement>();
	// The open page is brought into view in the box the list scrolls in, as it is drawn and when the product opens another page: clear
	// of what the box leaves out at its ends (its scroll-padding, as the part of a sheet the screen hides). Only that box moves: a list that goes by with the page never moves the page. A font that arrives later can move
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
		const from = box.getBoundingClientRect().top + box.clientTop;
		const own = page.getBoundingClientRect();
		const above = own.top - (from + (parseFloat(room.scrollPaddingTop) || 0));
		const below = own.bottom - (from + box.clientHeight - (parseFloat(room.scrollPaddingBottom) || 0));
		if (above < 0) box.scrollTop += Math.floor(above);
		else if (below > 0) box.scrollTop += Math.ceil(Math.min(below, above));
	}
	async function toggle(key: string, row: HTMLElement) {
		shown = shown === key ? undefined : key;
		if (shown !== key) return;
		await tick();
		// The group that closes can be a long one above it, and take the row that was pressed out of view: its pages are brought in, in the
		// box the list scrolls in or in the page, and then the row itself, which stays in view when its pages do not all fit
		row.nextElementSibling!.scrollIntoView({ block: 'nearest' });
		row.scrollIntoView({ block: 'nearest' });
	}
</script>

{#snippet chevron()}
	<svg class="t-ico t-contents-i" viewBox="0 -960 960 960" aria-hidden="true"><path d={CHEVRON} /></svg>
{/snippet}

{#snippet link(page: ContentsPage)}
	<a href={page.href} aria-current={page.href === current ? 'page' : undefined}>{page.title}</a>
{/snippet}

<!-- The row of what folds and its pages: it opens and closes at once, only its arrow turns -->
{#snippet fold(name: string, key: string, id: string, pages: ContentsPage[], href?: string)}
	{#if href}
		<!-- A section with its own page: the name leads to it, and the arrow beside it only folds -->
		<div class="t-contents-head">
			{@render link({ title: name, href })}
			<button type="button" class="t-contents-fold" aria-label={openLabel(name)} aria-expanded={shown === key} aria-controls={id} onclick={(event) => toggle(key, event.currentTarget.parentElement!)}>
				{@render chevron()}
			</button>
		</div>
	{:else}
		<button type="button" class="t-contents-head" aria-expanded={shown === key} aria-controls={id} onclick={(event) => toggle(key, event.currentTarget)}>
			<span>{name}</span>
			{@render chevron()}
		</button>
	{/if}
	<div {id} class="t-contents-level" style:display={shown === key ? undefined : 'none'}>
		{#each pages as page (page.href)}{@render link(page)}{/each}
	</div>
{/snippet}

<nav bind:this={nav} class="t-contents" aria-label={label}>
	{#each items as item, i (item)}
		{#if !isSection(item)}
			{@render link(item)}
		{:else if hasGroups(item)}
			<div role="group" aria-labelledby="{uid}-{i}">
				{#if item.href}
					<div id="{uid}-{i}" class="t-contents-group">{@render link({ title: item.title, href: item.href })}</div>
				{:else}
					<span id="{uid}-{i}" class="t-contents-group">{item.title}</span>
				{/if}
				{#each item.groups as group, g (g)}
					{#if group.label}
						{@render fold(group.label, keyOf(item, group), `${uid}-${i}-${g}`, group.pages)}
					{:else}
						{#each group.pages as page (page.href)}{@render link(page)}{/each}
					{/if}
				{/each}
			</div>
		{:else}
			{@render fold(item.title, keyOf(item), `${uid}-${i}`, pagesOf(item), item.href)}
		{/if}
	{/each}
</nav>
