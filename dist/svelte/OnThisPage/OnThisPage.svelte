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
	import '../shared/hold.js';
	import { tick, untrack } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import Breadcrumbs, { shownLevels, type Breadcrumb } from '../Breadcrumbs/Breadcrumbs.svelte';
	import Dialog from '../Dialog/Dialog.svelte';
	import Sheet from '../Sheet/Sheet.svelte';
	import { layerIsOpen } from '../Layer/Layer.svelte';
	import { warnOnce } from '../shared/deprecated';
	import { TOLERANCE, visibleIndex } from './on-this-page';

	interface Props {
		sections: PageSection[];
		/** "En esta página": the heading of the rail, the name of the nav, the line of the row and the title of the sheet or the dialog. */
		label: string;
		/** The name of the close button of the sheet or the dialog. */
		closeLabel: string;
		/** A phone: a row that says where you are and opens the list, in a sheet or, from 600, in a dialog, instead of the rail. */
		compact?: boolean;
		/** A bar that says the section on screen, which one it is of all of them and how far the person is. It opens nothing: beside it, the rail or the row are where a section is chosen. */
		progress?: boolean;
		/** A phone: a row of pills that stays at the top of the page, marks the section on screen and takes the page to the one tapped. A section inside another one has no pill of its own. */
		pills?: boolean;
		/** Every level of the product down to this page, which is the last one: the bar says them before the position once the title of the page has gone under the top bar, as links from 1024 and as text on a phone. */
		breadcrumbs?: Breadcrumb[];
		/** The name of that route for a screen reader: "Dónde estás". It goes with `breadcrumbs`. */
		breadcrumbsLabel?: string;
		/** The `id` of the title of the page, whose leaving brings the crumbs. */
		title?: string;
		/** The position among the sections, sub-sections counted ("5 de 10"). The bar needs it. */
		position?: (n: number, total: number) => string;
		/** The address is of these sections: choosing one leaves its `#id` there, and an address that names one opens there. Turn it off where it is not: an example, a panel over a screen. */
		address?: boolean;
		/** The `id` of the section on screen, kept by the component while the page scrolls. */
		current?: string;
	}

	let { sections, label, closeLabel, compact = false, progress = false, breadcrumbs, breadcrumbsLabel, title, pills = false, position, address = true, current = $bindable() }: Props = $props();

	$effect.pre(() => {
		if (breadcrumbs?.length && !breadcrumbsLabel) warnOnce('OnThisPage', '`breadcrumbs` needs `breadcrumbsLabel`, the name of the route for a screen reader.');
	});
	/** The route as text: what a phone says. */
	const said = $derived(breadcrumbs?.length ? shownLevels(breadcrumbs).map((one) => one.label).join(' / ') : undefined);

	const LIST = 'M120-200v-80h720v80H120Zm0-240v-80h720v80H120Zm0-240v-80h720v80H120Z';
	const CHEVRON = 'M480-345 240-585l56-56 184 184 184-184 56 56-240 240Z';
	const CLOSE = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';

	let open = $state(false);
	let bar = $state<HTMLElement>();
	/** The variant opens its sections over the page: only the row. The bar only says where the page is. */
	const sheeted = $derived(!pills && !progress && compact);
	/** Asked only by the variant that opens them: where there is no `matchMedia`, the rest is drawn too. */
	const tablet = $derived(sheeted ? new MediaQuery('min-width: 600px') : undefined);

	// What was open belongs to the variant and to the list it was opened with: another one starts closed
	const shape = $derived(`${progress} ${compact} ${sections.length > 1}`);
	$effect.pre(() => {
		void shape;
		open = false;
	});

	const marked = $derived(sections.find((one) => one.id === current) ?? sections[0]);

	/** The pills: one per section that is not inside another. */
	const tops = $derived(sections.filter((one) => !one.sub));
	const at = $derived(sections.indexOf(marked));
	/** The pill of the section on screen: a section inside another one marks the one it is in, and one with none before it the first. */
	const pill = $derived(sections.slice(0, at + 1).findLast((one) => !one.sub) ?? tops[0]);
	/** Whether the person asks for less motion: then the page and the row move at once. */
	const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
	/** Whether the component runs in the browser. Without script nothing knows the section on screen, and marking the first one would name a section that is not the one in sight. */
	let running = $state(false);
	$effect(() => {
		running = true;
	});
	let row = $state<HTMLElement>();
	/** Whether a finger is on the row: then the person is sliding it, and it does not slide back under the finger. */
	let touched = false;
	// The row slides on its own until the marked pill is whole in sight, in the middle when it can be. Only the row moves, never the page.
	// It runs again each time the marked pill changes, which reading `pill` here tracks
	$effect(() => {
		if (!row || !pill || !running || touched) return;
		const on = row.querySelector<HTMLElement>('[aria-current]');
		if (on) row.scrollTo({ left: on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2, behavior: calm() ? 'instant' : 'smooth' });
	});

	const target = (id: string) => document.getElementById(id);

	/**
	 * The box the sections scroll in, when they have one of their own (a panel, a frame of a page); none when it is the page that scrolls. A
	 * wrapper taller than the window is not one, however its overflow computes, and neither is one that leaves a section out.
	 */
	function boxOf(node: HTMLElement): HTMLElement | undefined {
		const holdsAll = (box: HTMLElement) => sections.every((one) => !target(one.id) || box.contains(target(one.id)));
		for (let one = node.parentElement; one && one !== document.body && one !== document.documentElement; one = one.parentElement)
			if (one.scrollHeight > one.clientHeight && one.clientHeight <= window.innerHeight && /auto|scroll/.test(getComputedStyle(one).overflowY) && holdsAll(one)) return one;
	}
	/** Where the content of a box starts on the screen: what the top of the window is to the page. */
	const edge = (box: HTMLElement | undefined) => (box ? box.getBoundingClientRect().top + box.clientTop : 0);
	/** How far a heading is from the place a jump leaves it. */
	const start = (node: HTMLElement, box: HTMLElement | undefined) => node.getBoundingClientRect().top - edge(box) - (parseFloat(getComputedStyle(node).scrollMarginTop) || 0);

	/** The section the person chose in the pills, while the page is on its way to it. */
	let chosen: string | undefined;
	/** The closest the page has been to it. Going back from there by more than this is the page going elsewhere. */
	let nearest = Infinity;
	const AWAY = 48;

	/** Whether the title of the page has gone under what covers the top of the page, the bar that the bar of the sections sticks under. */
	let away = $state(false);
	function measureTitle(box: HTMLElement | undefined) {
		// Only the bar with crumbs says anything about the title: nothing else measures it
		const head = progress && said && title ? target(title) : null;
		if (!head || !bar) return void (away = false);
		// What covers the top is where the bar sticks: the `top` of the first of it or its wrappers that sticks
		let covered = 0;
		for (let one: HTMLElement | null = bar; one && one !== box; one = one.parentElement) {
			const style = getComputedStyle(one);
			if (style.position === 'sticky') {
				covered = parseFloat(style.top) || 0;
				break;
			}
		}
		away = head.getBoundingClientRect().bottom <= edge(box) + covered;
	}

	/** Marks the section that is on screen, from where the headings are now. */
	function follow() {
		const found = sections.map((one) => ({ one, node: target(one.id) })).filter((entry): entry is { one: PageSection; node: HTMLElement } => entry.node !== null);
		if (found.length === 0) return;
		const box = boxOf(found[0].node);
		measureTitle(box);
		const starts = found.map(({ node }) => start(node, box));
		const [gone, shown, whole] = box ? [box.scrollTop, box.clientHeight, box.scrollHeight] : [window.scrollY, window.innerHeight, document.documentElement.scrollHeight];
		const atEnd = gone > 0 && shown + gone >= whole - 1;
		// A name of two lines makes the bar grow, and with it goes down the section it has just marked: that much more still counts as reached
		const [marking, line] = untrack(() => [found.findIndex(({ one }) => one.id === current), bar?.firstElementChild as HTMLElement | undefined]);
		if (line && marking >= 0) starts[marking] -= line.offsetHeight - (parseFloat(getComputedStyle(line).minHeight) || line.offsetHeight);
		// The pills mark the section chosen, and none of those the page goes through on its way, until it arrives. One near the end may be
		// too short to arrive, or arrive with the page at its end, where the last one would be marked: it stays chosen
		const held = found.findIndex(({ one }) => one.id === chosen);
		const left = Math.abs(starts[held]);
		// A drag of the scrollbar sends no event: it shows only in the page going away from the section
		if (held < 0 || (!atEnd && left <= TOLERANCE) || left > nearest + AWAY) chosen = undefined;
		else nearest = Math.min(nearest, left);
		current = chosen ?? found[visibleIndex(starts, atEnd)].one.id;
	}

	// A touch, the wheel or a key out of the pills is the person taking the page over: they go back to saying what is on screen
	$effect(() => {
		const own = pills ? row : undefined;
		if (!own) return;
		const release = (event: Event) => {
			// A drag moves the page wherever it starts, on the pills too; a tap there is the pills being used
			if (event.type === 'touchmove' || !own.contains(event.target as Node)) chosen = undefined;
		};
		const taken = ['pointerdown', 'touchstart', 'touchmove', 'wheel', 'keydown'];
		taken.forEach((type) => window.addEventListener(type, release, { passive: true, capture: true }));
		return () => taken.forEach((type) => window.removeEventListener(type, release, { capture: true }));
	});

	function scrollTo(id: string, instant: boolean) {
		const behavior = instant || calm() ? 'instant' : 'smooth';
		const node = target(id);
		if (!node) return;
		const box = boxOf(node);
		// In a box of its own only the box moves: `scrollIntoView` would take the page with it
		if (box) box.scrollTo({ top: box.scrollTop + start(node, box), behavior });
		else node.scrollIntoView({ block: 'start', behavior });
	}

	async function jump(id: string, event?: Event) {
		event?.preventDefault();
		current = id;
		if (pills) {
			chosen = id;
			nearest = Infinity;
		}
		if (sheeted) {
			// What it opened leaves and gives the focus back to the row before the page moves, or that focus would pull the page back
			open = false;
			await tick();
			await tick();
		}
		scrollTo(id, false);
		if (address) history.replaceState(history.state, '', `#${encodeURIComponent(id)}`);
	}


	$effect(() => {
		// The sections are read again when the list changes
		void sections;
		follow();
		// Another box that scrolls, a side menu or the list of the bar, says nothing about these sections
		const onscroll = (event: Event) => {
			// An open layer fixes the page where it was: the window says 0 and the document is as tall as the screen
			if (layerIsOpen()) return;
			const first = sections.map((one) => target(one.id)).find((node) => node !== null);
			if (!(event.target instanceof Node) || !first || event.target.contains(first)) follow();
		};
		// Captured: the scroll of a box does not reach the window on its way up
		window.addEventListener('scroll', onscroll, { passive: true, capture: true });
		const onresize = () => {
			if (!layerIsOpen()) follow();
		};
		window.addEventListener('resize', onresize);
		return () => {
			window.removeEventListener('scroll', onscroll, { capture: true });
			window.removeEventListener('resize', onresize);
		};
	});

	// An address that names a section opens the page there, once, as soon as the heading is in the page
	let arrived = false;
	$effect(() => {
		if (arrived || !address) return;
		const id = decodeURIComponent(location.hash.slice(1));
		if (!id || !sections.some((one) => one.id === id) || !target(id)) return;
		arrived = true;
		current = id;
		scrollTo(id, true);
	});
</script>

{#snippet links()}
	{#each sections as one (one.id)}
		<a href="#{encodeURIComponent(one.id)}" class:t-toc-sub={one.sub} aria-current={one.id === marked?.id ? 'true' : undefined} onclick={(event) => jump(one.id, event)}>{one.title}</a>
	{/each}
{/snippet}

{#snippet list(sheet: boolean)}
	<nav class="t-toc" class:t-toc--sheet={sheet} aria-label={label}>
		{#if !sheet}<span class="t-toc-h">{label}</span>{/if}
		{@render links()}
	</nav>
{/snippet}

<!-- The section on screen and where it is: its crumbs once the title of the page has gone, and its position -->
{#snippet name()}
	{#snippet place()}<small>{#if said && away}<span>{said}{' · '}</span>{/if}{position?.(at + 1, sections.length)}</small>{/snippet}
	{#if breadcrumbs?.length}
		<div>
			<b>{marked.title}</b>
			<!-- The levels are links on a wide screen and text on a phone: telar.css shows only one of them, to a screen reader too -->
			<div class="t-tocbar-where">{#if away}<Breadcrumbs items={breadcrumbs} label={breadcrumbsLabel!} internalStill />{/if}{@render place()}</div>
		</div>
	{:else}
		<span><b>{marked.title}</b>{@render place()}</span>
	{/if}
{/snippet}

{#if pills}
	{#if tops.length}
		<nav class="t-pills--scroll t-pills--follow" aria-label={label} bind:this={row} ontouchstart={() => (touched = true)} ontouchend={() => (touched = false)} ontouchcancel={() => (touched = false)}>
			{#each tops as one (one.id)}
				{@const on = running && one.id === pill?.id}
				<a class="t-pill" class:is-on={on} href="#{encodeURIComponent(one.id)}" aria-current={on ? 'true' : undefined} onclick={(event) => jump(one.id, event)}>{one.title}</a>
			{/each}
		</nav>
	{/if}
{:else if progress}
	{#if sections.length > 1}
		<nav class="t-tocbar" aria-label={label} bind:this={bar}>
			<div class="t-tocbar-line">
				<!-- The bar only says where the page is and leads to the levels over it: the rail or the row are where a section is chosen -->
				<div class="t-tocbar-name">{@render name()}</div>
			</div>
			<div class="t-tocbar-segs" aria-hidden="true">
				{#each sections as one, index (one.id)}<i class:is-on={index <= at}></i>{/each}
			</div>
		</nav>
	{:else if marked}
		<!-- With one section there is nowhere to go: only its name -->
		<nav class="t-tocbar" aria-label={label}>
			<div class="t-tocbar-line"><div class="t-tocbar-name"><span><b>{marked.title}</b></span></div></div>
		</nav>
	{/if}
{:else if compact}
	<button type="button" class="t-tocrow" aria-haspopup="dialog" onclick={() => (open = true)}>
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={LIST} /></svg>
		<span>{label}{#if marked}<b>{marked.title}</b>{/if}</span>
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CHEVRON} /></svg>
	</button>
{:else}
	{@render list(false)}
{/if}
{#if sheeted && tablet?.current}
	<Dialog bind:open {label}>
		{#snippet header()}
			<div class="t-dialog-title">
				<h4>{label}</h4>
				<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label={closeLabel} onclick={() => (open = false)}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CLOSE} /></svg></button>
			</div>
		{/snippet}
		{@render list(true)}
	</Dialog>
{:else if sheeted}
	<Sheet bind:open title={label} {closeLabel}>
		{@render list(true)}
	</Sheet>
{/if}
