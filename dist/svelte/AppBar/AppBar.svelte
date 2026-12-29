<script lang="ts">
	import { tick, untrack, type Snippet } from 'svelte';
	import Button from '../Button/Button.svelte';
	import HeadPill from '../HeadPill/HeadPill.svelte';
	import IconButton from '../IconButton/IconButton.svelte';
	import Menu from '../Menu/Menu.svelte';
	import { milliseconds, token } from '../shared/motion';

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
	/** Every action is in the menu, because the title needs the room of the buttons. */
	let gathered = $state(false);
	/** What the title needs now: what is drawn follows it once the menu is closed. */
	let needed = $state(false);
	let open = $state(false);
	// What goes in the menu: two actions are both in view, and more leave there all but the first one
	const rest = $derived(gathered ? list : list.length > 2 ? list.slice(1) : []);

	let head = $state<HTMLElement>();
	let row = $state<HTMLElement>();
	let heading = $state<HTMLElement>();
	let acts = $state<HTMLElement>();
	let name = $state<HTMLElement>();
	/** Where a sticky head rests and how much of it leaves, for the stylesheet: it cannot measure them. */
	let place = $state<{ boxed: boolean; rest: number; pad: number; height: number; left: number; right: number }>();
	/** How much room the wider of the two sides leaves out at each side of the name. */
	let side = $state(0);
	// The page has moved under the buttons, and the title has gone behind them
	let over = $state(false);
	let away = $state(false);

	/** How far the page goes under the buttons before they change. */
	const FEW = 8;
	/** One round button, and the pill of two. */
	const ONE = 44;
	const TWO = 96;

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
		// The title is where these measures put it, not where it was
		tick().then(() => place && look());
	}

	function look() {
		const [bar, line, title] = [head!, row!, heading!].map((one) => one.getBoundingClientRect());
		over = line.top - bar.top > FEW;
		away = over && title.bottom < line.bottom - FEW;
		const beside = back ? ONE : 0;
		// On a computer the main action is written and never leaves
		const said = !!acts?.querySelector<HTMLElement>(':scope>.t-btn')?.offsetWidth;
		needed = away && list.length > 1 && !said && written() > line.width - 2 * (Math.max(beside, TWO) + FEW);
		const widest = Math.max(beside, needed && !open ? ONE : (acts?.offsetWidth ?? 0));
		side = widest && widest + FEW;
	}

	/** How wide the name is when nothing cuts it. */
	function written() {
		const range = document.createRange();
		range.selectNodeContents(name!);
		return range.getBoundingClientRect().width;
	}

	// The pill closes over its last button before it leaves, and opens from it as it comes back
	const WHOLE = 'inset(-1px round 23px)';
	const LAST = 'inset(-1px -1px -1px 52px round 22px)';
	let motion: Animation | undefined;

	function clip(closes: boolean, duration: string) {
		const [from, to] = closes ? [WHOLE, LAST] : [LAST, WHOLE];
		motion = acts!.animate([{ clipPath: from }, { clipPath: to }], { duration: milliseconds(token(acts!, duration)), easing: token(acts!, '--ease-out') });
		return motion.finished.catch(() => undefined);
	}

	async function regroup(to: boolean, wanted: () => boolean) {
		const moves = !matchMedia('(prefers-reduced-motion:reduce)').matches;
		// A menu that has just closed is let go first
		await Promise.all((acts!.querySelector('.t-menu-wrap')?.getAnimations() ?? []).map((one) => one.finished.catch(() => undefined)));
		if (to && moves && wanted()) await clip(true, '--motion-fast');
		if (!wanted()) return;
		const held = acts!.contains(document.activeElement);
		gathered = to;
		await tick();
		if (!acts) return;
		if (held) acts.querySelector<HTMLElement>('.t-headpill>:last-child .t-iconbtn,.t-iconbtn[aria-haspopup]')?.focus({ preventScroll: true });
		if (!to && moves) clip(false, '--motion-base');
	}

	$effect(() => {
		// A menu that opens is never cut, nor changes under the finger
		if (open) motion?.cancel();
		if (open || !acts || needed === gathered) return;
		const to = needed;
		let wanted = true;
		untrack(() => regroup(to, () => wanted));
		return () => {
			if (untrack(() => gathered) === to) return;
			wanted = false;
			motion?.cancel();
		};
	});

	$effect(() => {
		void [title, list.length, gathered, open];
		untrack(() => place && look());
	});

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
			over = away = needed = false;
		};
	});
</script>

{#snippet icon(path: string)}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={path} /></svg>{/snippet}
{#snippet button(action: Action, variant?: 'text')}<IconButton label={action.label} {variant} href={action.href} onclick={action.onclick}>{@render icon(action.icon)}</IconButton>{/snippet}
{#snippet more()}{@render icon(MORE)}{/snippet}
{#snippet menu(triggerClass: string)}
	<Menu label={moreLabel} {triggerClass} trigger={more} items={rest.map(({ label, icon, href }, at) => ({ value: String(at), label, icon, href }))} bind:open onselect={(at) => rest[Number(at)].onclick?.()} />
{/snippet}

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
			{#if sticky}<span bind:this={name} class="t-appbar-name" aria-hidden="true">{title}</span>{/if}
			{#if own}
				<div bind:this={acts} class="t-appbar-acts">{@render own()}</div>
			{:else if list.length}
				<div bind:this={acts} class="t-appbar-acts t-appbar-acts--list">
					{#if gathered}
						{@render menu('t-iconbtn')}
					{:else if list.length === 1}
						{@render button(list[0])}
					{:else}
						<HeadPill label={actionsLabel}>
							{@render button(list[0], 'text')}
							{#if rest.length}
								{@render menu('t-iconbtn t-iconbtn--plain')}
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
