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
	import { untrack } from 'svelte';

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
	const entries = $derived.by(() => {
		let n = 0;
		return items.map((item) => ({ item, place: isSection(item) ? n++ : -1 }));
	});
	const sections = $derived(items.filter(isSection));

	// One section is open at most: the one of the open page, and the first while the open page is in none
	let shown = $state<number | undefined>(
		untrack(() => {
			const found = sections.findIndex((section) => section.href === current || pagesOf(section).some((page) => page.href === current));
			return found >= 0 ? found : sections.length ? 0 : undefined;
		})
	);
	function toggle(place: number) {
		shown = shown === place ? undefined : place;
	}
</script>

{#snippet link(page: ContentsPage)}
	<a href={page.href} aria-current={page.href === current ? 'page' : undefined}>{page.title}</a>
{/snippet}

<nav class="t-contents" aria-label={label}>
	{#each entries as { item, place } (item)}
		{#if isSection(item)}
			{#if item.href}
				<!-- A section with its own page: the name leads to it, and the arrow beside it only folds -->
				<div class="t-contents-head" style="--i:{place};--n:{sections.length}">
					<a href={item.href} aria-current={item.href === current ? 'page' : undefined}>{item.title}{' '}<i>{pagesOf(item).length}</i></a>
					<button type="button" class="t-contents-fold" aria-label={openLabel(item.title)} aria-expanded={shown === place} aria-controls="{uid}-{place}" onclick={() => toggle(place)}>
						<svg class="t-ico t-contents-i" viewBox="0 -960 960 960" aria-hidden="true"><path d={CHEVRON} /></svg>
					</button>
				</div>
			{:else}
				<button type="button" class="t-contents-head" aria-expanded={shown === place} aria-controls="{uid}-{place}" style="--i:{place};--n:{sections.length}" onclick={() => toggle(place)}>
					<span>{item.title}{' '}<i>{pagesOf(item).length}</i></span>
					<svg class="t-ico t-contents-i" viewBox="0 -960 960 960" aria-hidden="true"><path d={CHEVRON} /></svg>
				</button>
			{/if}
			<!-- A section opens and closes at once: only its arrow turns -->
			<div id="{uid}-{place}" class="t-contents-level" style:display={shown === place ? undefined : 'none'}>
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
