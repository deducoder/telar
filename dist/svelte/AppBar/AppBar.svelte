<script lang="ts">
	import type { Snippet } from 'svelte';
	import Button from '../Button/Button.svelte';
	import HeadPill from '../HeadPill/HeadPill.svelte';
	import IconButton from '../IconButton/IconButton.svelte';
	import Menu from '../Menu/Menu.svelte';

	const ARROW = 'm313-440 224 224-57 56-320-320 320-320 57 56-224 224h487v80H313Z';
	const MORE =
		'M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z';

	interface Action {
		/** What it does: the name of its button, and its text in the menu. */
		label: string;
		/** Path data of a 960-unit icon, as in `t-ico`. */
		icon: string;
		onclick?: () => void;
		/** Leads to another screen: a link, which works without JavaScript. */
		href?: string;
	}

	interface Props {
		/** The name of the screen: its `h1`. */
		title: string;
		/** One sentence under the title. */
		subtitle?: string;
		/** A screen opened from another one: the arrow back to `href`, a link read as `label`, which says where it leads. */
		back?: { href: string; label: string };
		/** What can be done in the screen, the main one first: two are in view and, from three on, the first one and a menu with the others. Or the buttons of the product, drawn as given at the end of the line. */
		actions?: Action[] | Snippet;
		/** While the page scrolls, the buttons stay at the top and the title goes with them. */
		sticky?: boolean;
		/** What scrolls the content, when `sticky`: without it, the nearest box that scrolls or the window. */
		scroller?: HTMLElement;
		/** The name of the button that opens the menu. */
		moreLabel?: string;
		/** The name of the buttons as a group, when there are two. */
		actionsLabel?: string;
	}

	let { title, subtitle, back, actions, sticky = false, scroller, moreLabel = 'Más opciones', actionsLabel = 'Acciones de la página' }: Props = $props();

	const list = $derived(Array.isArray(actions) ? actions : []);
	const own = $derived(Array.isArray(actions) ? undefined : actions);
	// What goes in the menu: two actions are both in view, and more leave there all but the first one
	const rest = $derived(list.length > 2 ? list.slice(1) : []);

	let head = $state<HTMLElement>();
	let row = $state<HTMLElement>();
	let heading = $state<HTMLElement>();
	/** Where a sticky head rests and how much of it leaves, for the stylesheet: it cannot measure them. */
	let place = $state<{ boxed: boolean; rest: number; pad: number; height: number; left: number; right: number }>();
	/** How much room the wider of the two sides leaves out at each side of the name. */
	let side = $state(0);
	// The page has moved under the buttons, and the title has gone behind them
	let over = $state(false);
	let away = $state(false);

	/** How far the page goes under the buttons before they change. */
	const FEW = 8;

	/** The box that scrolls what is in it, or nothing when it is the page. */
	function boxOf(one: HTMLElement): HTMLElement | undefined {
		for (let up = one.parentElement; up && up !== document.body && up !== document.documentElement; up = up.parentElement) if (/auto|scroll|hidden/.test(getComputedStyle(up).overflowY)) return up;
	}

	function measure() {
		const box = scroller ?? boxOf(head!);
		// Where it is with nothing scrolled, wherever the page is now
		head!.style.position = 'static';
		const { top, left, right } = head!.getBoundingClientRect();
		const height = heading!.parentElement!.getBoundingClientRect().bottom - top;
		head!.style.position = '';
		const pad = box ? parseFloat(getComputedStyle(box).paddingTop) : 0;
		const start = box ? box.getBoundingClientRect().top + box.clientTop - box.scrollTop + pad : -window.scrollY;
		const page = head!.parentElement!.getBoundingClientRect();
		place = { boxed: !!box, rest: top - start, pad, height: Math.max(height, row!.offsetHeight), left: left - page.left, right: page.right - right };
		look();
	}

	function look() {
		const [bar, line, title] = [head!, row!, heading!].map((one) => one.getBoundingClientRect());
		over = line.top - bar.top > FEW;
		away = over && title.bottom < line.bottom - FEW;
		side = Math.max(...[...row!.querySelectorAll<HTMLElement>(':scope>:is(.t-appbar-back,.t-appbar-acts)')].map((one) => one.offsetWidth + FEW), 0);
	}

	$effect(() => {
		if (!sticky || !head || !row) return;
		const sizes = new ResizeObserver(measure);
		for (const one of [head, head.parentElement!, row, scroller ?? boxOf(head) ?? document.documentElement]) sizes.observe(one);
		// Heard on its way down: a box that scrolls tells nobody around it
		window.addEventListener('scroll', look, { capture: true, passive: true });
		return () => {
			sizes.disconnect();
			window.removeEventListener('scroll', look, { capture: true });
			place = undefined;
			over = away = false;
		};
	});
</script>

{#snippet icon(path: string)}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={path} /></svg>{/snippet}
{#snippet button(action: Action, variant?: 'text')}<IconButton label={action.label} {variant} href={action.href} onclick={action.onclick}>{@render icon(action.icon)}</IconButton>{/snippet}
{#snippet more()}{@render icon(MORE)}{/snippet}

<header
	bind:this={head}
	class={['t-appbar', back && 't-appbar--back', sticky && 't-appbar--sticky', sticky && (scroller || place?.boxed) && 't-appbar--boxed', place && 'is-set', over && 'is-over', away && 'is-away']}
	style:--t-appbar-rest={place && `${place.rest}px`}
	style:--t-appbar-pad={place && `${place.pad}px`}
	style:--t-appbar-h={place && `${place.height}px`}
	style:--t-appbar-l={place && `${place.left}px`}
	style:--t-appbar-r={place && `${place.right}px`}
	style:--t-appbar-side={place && `${side}px`}
>
	{#if back || own || list.length || sticky}
		<div bind:this={row} class="t-appbar-row">
			{#if back}<div class="t-appbar-back"><IconButton label={back.label} href={back.href}>{@render icon(ARROW)}</IconButton></div>{/if}
			<!-- The same title, for the eyes: what is heard is the one under the buttons -->
			{#if sticky}<span class="t-appbar-name" aria-hidden="true">{title}</span>{/if}
			{#if own}
				<div class="t-appbar-acts">{@render own()}</div>
			{:else if list.length}
				<div class="t-appbar-acts t-appbar-acts--list">
					{#if list.length === 1}
						{@render button(list[0])}
					{:else}
						<HeadPill label={actionsLabel}>
							{@render button(list[0], 'text')}
							{#if rest.length}
								<Menu label={moreLabel} triggerClass="t-iconbtn t-iconbtn--plain" trigger={more} items={rest.map(({ label, icon, href }, at) => ({ value: String(at), label, icon, href }))} onselect={(at) => rest[Number(at)].onclick?.()} />
							{:else}
								{@render button(list[1], 'text')}
							{/if}
						</HeadPill>
					{/if}
					<!-- The same main action, written, for a computer: only one of the two is ever drawn, and heard -->
					{#if list[0].href !== undefined}
						<a class="t-btn t-btn--primary t-btn--small" href={list[0].href} onclick={list[0].onclick}>{list[0].label}</a>
					{:else}
						<Button small onclick={list[0].onclick}>{list[0].label}</Button>
					{/if}
				</div>
			{/if}
		</div>
	{/if}
	<div class="t-appbar-title">
		<h1 bind:this={heading}>{title}</h1>
		{#if subtitle}<p>{subtitle}</p>{/if}
	</div>
</header>
