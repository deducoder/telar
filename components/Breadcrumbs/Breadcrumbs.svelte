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
	import { untrack } from 'svelte';
	import { milliseconds, token } from '../shared/motion';

	interface Props {
		/** Every level of the product down to this page, in order: the last one is the page itself. It is the structure of the product, not the way the person came. */
		items: Breadcrumb[];
		/** The name of the nav, for a screen reader: "Dónde estás". */
		label: string;
		/** @internal Only for OnThisPage, whose bar changes its section and its position at once, beside the route: not public API. */
		internalStill?: boolean;
	}

	let { items, label, internalStill = false }: Props = $props();

	/** A level is the same one while it keeps its place in the product and its name: that is what is seen. */
	const levels = $derived(shownLevels(items.map((one, place) => ({ ...one, key: `${place} ${one.label}` }))));

	/** A name or a slash that leaves, drawn apart where it was seen and as much as it was. */
	interface Leaving {
		id: number;
		text: string;
		/** From the left edge of the route. */
		left: number;
		/** Only of a name that was cut or clipped. */
		width?: number;
		page: boolean;
		opacity: number;
	}
	/** Where a level was seen before a change, and how much of it and of its slash. */
	interface Seen {
		start: number;
		opacity: number;
		slash?: number;
	}

	let nav = $state<HTMLElement>();
	let leaving = $state.raw<Leaving[]>([]);
	let ids = 0;
	let drawn: string[] = [];
	let before: Map<string, Seen> | undefined;
	/** Whether the focus was in the route before a change. */
	let held = false;

	const rowsOf = (route: HTMLElement) => [...route.querySelectorAll('li')];
	const slashOf = (row: Element) => row.querySelector('.t-crumbs-sep');
	const opacityOf = (node: Element) => Number(getComputedStyle(node).opacity);
	const startOf = (row: Element) => row.getBoundingClientRect().left;

	/** Looks at the route before it changes: where each level is, and what of it will not be there. */
	function look(route: HTMLElement, next: { key: string }[]) {
		const { left: edge, right: end } = route.getBoundingClientRect();
		const seen = new Map<string, Seen>();
		const left: Leaving[] = [];
		const leaves = (node: Element, opacity: number, page = false) => {
			const box = node.getBoundingClientRect();
			// What was clipped at the end of the route stays out of sight as it leaves
			const room = end - box.left;
			if (opacity > 0 && room > 0) left.push({ id: ids++, text: node.textContent!, left: box.left - edge, width: room < box.width || (page && node.scrollWidth > node.clientWidth) ? Math.min(box.width, room) : undefined, page, opacity });
		};
		rowsOf(route).forEach((row, i) => {
			const [key, slash, opacity] = [drawn[i], slashOf(row), opacityOf(row)];
			seen.set(key, { start: startOf(row), opacity, slash: slash ? opacityOf(slash) : undefined });
			const place = next.findIndex((one) => one.key === key);
			if (place < 0) {
				const page = row.querySelector('[aria-current] > span');
				leaves(page ?? row.querySelector('a')!, opacity, !!page);
			}
			// The slash of a level that stays leaves with the last one: that level is the page now
			if (slash && (place < 0 || place === next.length - 1)) leaves(slash, opacity * opacityOf(slash));
		});
		before = seen;
		leaving = [...leaving, ...left];
	}

	/** Moves the levels from where they were seen: together, once what leaves is gone, and what is new comes with them a little later. */
	function move(route: HTMLElement, from: Map<string, Seen>) {
		const time = (name: string) => milliseconds(token(route, name));
		const easing = token(route, '--ease-out');
		const duration = time('--motion-base');
		const wait = leaving.length ? time('--motion-fast') : 0;
		const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const rows = rowsOf(route);
		for (const row of rows) for (const node of [row, slashOf(row)]) node?.getAnimations().forEach((one) => one.cancel());
		const same = drawn.findLastIndex((key) => from.has(key));
		const by = same < 0 ? 0 : from.get(drawn[same])!.start - startOf(rows[same]);
		const fade = (node: Element, opacity = 0) => {
			if (opacity < 1) node.animate([{ opacity }, { opacity: 1 }], { duration, delay: wait + time('--motion-stagger'), easing, fill: 'backwards' });
		};
		rows.forEach((row, i) => {
			const was = from.get(drawn[i]);
			// With less motion they wait where they were and are in their place at once
			if (by) row.animate([{ transform: `translateX(${by}px)` }, { transform: 'none' }], { duration: calm ? 0 : duration, delay: wait, easing, fill: 'backwards' });
			fade(row, was?.opacity);
			const slash = slashOf(row);
			if (slash && was) fade(slash, was.slash);
		});
	}

	$effect.pre(() => {
		const next = levels;
		untrack(() => {
			before = undefined;
			held = !!nav?.contains(document.activeElement);
			// Nothing to change from: it is drawn for the first time, it says the same or it is not shown
			const shown = !internalStill && nav && 'animate' in nav && nav.getClientRects().length > 0;
			// With no levels the nav goes, and what was leaving with it: the next route starts anew, as the first one did
			if (!next.length) leaving = [];
			else if (shown && next.map((one) => one.key).join('\n') !== drawn.join('\n')) look(nav!, next);
			drawn = next.map((one) => one.key);
		});
	});
	$effect(() => {
		void levels;
		if (nav && before) untrack(() => move(nav!, before!));
		before = undefined;
		// The level that was touched is the page now, and no longer a link. The product may give the focus to its new page instead
		if (nav && held && document.activeElement === document.body) nav.querySelector<HTMLElement>('a, [aria-current]')!.focus({ preventScroll: true });
	});

	/** Fades what leaves and, once it is gone, takes it out. */
	const leaves = (one: Leaving) => (node: HTMLElement) => {
		const out = node.animate([{ opacity: one.opacity }, { opacity: 0 }], { duration: milliseconds(token(node, '--motion-fast')), easing: token(node, '--ease-in'), fill: 'forwards' });
		out.onfinish = () => (leaving = leaving.filter((other) => other !== one));
	};
</script>

{#if levels.length}
	<nav class="t-crumbs" aria-label={label} bind:this={nav}>
		<ol>
			{#each levels as one, i (one.key)}
				{@const page = i === levels.length - 1}
				<li data-label={page ? one.label : undefined}>
					{#if page}<span aria-current="page" tabindex="-1"><span>{one.label}</span></span>{:else}<a href={one.href}>{one.label}</a><span class="t-crumbs-sep" aria-hidden="true">/</span>{/if}
				</li>
			{/each}
		</ol>
		{#each leaving as one (one.id)}
			<span class={['t-crumbs-gone', one.page && 'is-page']} style:left="{one.left}px" style:width={one.width === undefined ? undefined : `${one.width}px`} aria-hidden="true" inert {@attach untrack(() => leaves(one))}>{one.text}</span>
		{/each}
	</nav>
{/if}
