<script lang="ts">
	import { tick, untrack } from 'svelte';
	import { icons } from '../icons';
	import { pages, type ManualPage } from './pages';
	import { address, families, home } from './routes';

	interface Props {
		/** The page that is open; none when the address names a page that does not exist. */
		current?: ManualPage;
		view?: 'light' | 'dark';
		/** Where it is drawn: `menu`, beside the page of a desktop, or `sheetmenu`, in the sheet of a phone. */
		class: 'menu' | 'sheetmenu';
	}

	let { current, view, class: place }: Props = $props();

	type Section = keyof typeof families;
	const sections = Object.keys(families) as Section[];
	const start = pages.find((one) => one.path === home)!;
	const uid = $props.id();
	// One section is open at most: the one of the page that is open, and Foundations on Start
	let shown = $state<Section | undefined>(untrack(() => (current && current.group !== 'Start' ? current.group : 'Foundations')));
	async function toggle(section: Section, head: HTMLElement) {
		shown = shown === section ? undefined : section;
		if (shown !== section) return;
		await tick();
		// Opened while the other was read far down, its first pages would start behind the headers: the menu goes back to them
		const hidden = head.getBoundingClientRect().bottom - head.nextElementSibling!.getBoundingClientRect().top;
		if (hidden <= 0) return;
		let box: HTMLElement | null = head.parentElement;
		while (box && !/auto|scroll/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
		if (box) box.scrollTop -= hidden;
	}
</script>

{#snippet link(one: ManualPage)}
	<a href={address(one.path, view)} aria-current={one.path === current?.path ? 'page' : undefined}><span>{one.title}</span></a>
{/snippet}

<nav class="t-sidenav {place}" aria-label="Documentación">
	{@render link(start)}
	<!-- The pieces of Disclosure without the component: its fold moves what follows its own box, and here the headers and the pages are
	     children of the menu, so the headers can stay in view. A section opens and closes at once; only its chevron turns -->
	{#each sections as section (section)}
		<button type="button" class="t-disc head" aria-expanded={shown === section} aria-controls="{uid}-{section}" onclick={(event) => toggle(section, event.currentTarget)}>
			<span class="t-disc-t">{section}{' '}<i>{pages.filter((one) => one.group === section).length}</i></span>
			<span class="t-disc-i">
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={icons.chevron} /></svg>
			</span>
		</button>
		<div id="{uid}-{section}" class="t-disc-body" style:display={shown === section ? undefined : 'none'}>
			{#each families[section] as family (family)}
				<span class="t-sidenav-group">{family}</span>
				{#each pages.filter((one) => one.group === section && one.family === family) as one (one.path)}
					{@render link(one)}
				{/each}
			{/each}
		</div>
	{/each}
</nav>

<style>
	/* The headers are 48 high. `--edge` is the space from the menu to the sides of what it scrolls in, which the headers also cover, all
	   but `--bar` at the right: an iPhone draws its scrollbar there, and a header over it would cut it. The pages end further in */
	nav {
		--head: 48px;
		--bar: 8px;
	}
	/* On a desktop the menu is the box that scrolls. It has no space above or below: a header that sticks would stick that far from the
	   edge, with the pages showing past it. The space is of what is first and last, and scrolls with it */
	.menu {
		--edge: 12px;
		position: sticky;
		top: 88px;
		align-self: start;
		width: 272px;
		max-height: calc(100dvh - 112px);
		padding-block: 0;
		overflow-y: auto;
	}
	.menu > a:first-child {
		margin-top: 12px;
	}
	.menu > .t-disc-body:last-child {
		padding-bottom: 12px;
	}
	/* In the sheet the menu has no box of its own, and it is the body of the sheet that scrolls: the menu lets its headers stick to it */
	.sheetmenu {
		--edge: 16px;
		width: auto;
		padding: 0;
		overflow: visible;
		background: none;
	}
	/* Both headers stay in view: Foundations at the top; Components under it, and at the bottom while its place is further down. Each
	   one is painted as what is behind the menu, over the pages that pass */
	.head {
		position: sticky;
		z-index: 1;
		width: auto;
		height: var(--head);
		margin: 0 calc(var(--bar) - var(--edge)) 0 calc(-1 * var(--edge));
		padding: 0 max(0px, calc(var(--edge) - var(--bar) - 8px)) 0 calc(var(--edge) + 12px);
		background: var(--surface-alt);
	}
	.sheetmenu .head {
		background: var(--surface);
	}
	.head:nth-of-type(1) {
		top: 0;
	}
	.head:nth-of-type(2) {
		top: var(--head);
		bottom: 0;
	}
	/* The ring is drawn inside: outside it would be cut by the box, and a rounded header would show the pages at its corners */
	.head:focus-visible {
		outline-offset: -3px;
		border-radius: 0;
	}
	/* The pages of a section keep the arrangement of the menu: one under the other, 2 apart, none of them squeezed */
	nav .t-disc-body {
		gap: 2px;
	}
	nav > *,
	nav .t-disc-body > * {
		flex: none;
	}
	/* A link brought into view, as the one that takes the focus, is left clear of the headers: two above it, one below */
	nav a {
		scroll-margin: calc(2 * var(--head)) 0 var(--head);
	}
</style>
