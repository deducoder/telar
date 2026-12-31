<script lang="ts">
	import { tick, untrack, type Snippet } from 'svelte';
	import Button from '../Button/Button.svelte';
	import HeadPill from '../HeadPill/HeadPill.svelte';
	import IconButton from '../IconButton/IconButton.svelte';
	import Menu from '../Menu/Menu.svelte';
	import '../shared/hold.js';
	import { milliseconds, token } from '../shared/motion';
	import { scrollerOf } from '../shared/scroller';
	import { linePushed, lineTaken, ownLine } from '../shared/top-line.svelte';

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
		/** The state of what the screen shows, under its title, and beside it on a computer: a `Badge`. It is drawn twice, so it carries no `id`. */
		status?: Snippet;
		/** A screen opened from another one: the arrow back to `href`, a link read as `label`, which says where it leads. `name` is the place alone, as a computer writes it: it is part of `label`. */
		back?: { href: string; label: string; name?: string };
		/** What can be done in the screen, the main one first: up to three are in view and, from four on, the first two and a menu with the others. A computer writes the first two. Or the buttons of the product, drawn as given at the end of the line. */
		actions?: Action[] | Snippet;
		/** While the page scrolls, the buttons stay at the top and the title goes with them. */
		sticky?: boolean;
		/** What scrolls the content, when `sticky`: without it, the nearest box that scrolls or the window. */
		scroller?: HTMLElement;
		/** The name of the button that opens the menu. */
		moreLabel?: string;
		/** The name of the buttons as a group, when there are two or more. */
		actionsLabel?: string;
	}

	let { title, subtitle, status, back, actions, sticky = false, scroller, moreLabel = 'Más opciones', actionsLabel = 'Acciones de la página' }: Props = $props();

	const items = (some: Action[]) => some.map(({ label, icon, href }, at) => ({ value: String(at), label, icon, href }));
	const list = $derived(Array.isArray(actions) ? actions : []);
	const own = $derived(Array.isArray(actions) ? undefined : actions);
	/** Every action is in the menu, because the title needs the room of the buttons. */
	let gathered = $state(false);
	/** What the title needs now: what is drawn follows it once the menu is closed. */
	let needed = $state(false);
	let open = $state(false);
	/** How many buttons a phone shows: the menu is one of them. */
	const MOST = 3;
	// What goes in the menu: three actions are all in view, and more leave there all but the first two
	const rest = $derived(gathered ? list : list.length > MOST ? list.slice(MOST - 1) : []);

	/** On a computer the first two are written while they fit, and the others are in a menu after them. */
	let texts = $state(2);
	const beside = $derived(list.slice(texts));
	let besideOpen = $state(false);

	// A menu goes with the actions it had, and does not come back open
	$effect(() => {
		if (!rest.length) open = false;
		if (!beside.length) besideOpen = false;
	});

	let head = $state<HTMLElement>();
	let row = $state<HTMLElement>();
	let heading = $state<HTMLElement>();
	let acts = $state<HTMLElement>();
	let name = $state<HTMLElement>();
	/** The title, its state and its line. */
	let below = $state<HTMLElement>();
	let mark = $state<HTMLElement>();
	/** Where a sticky head rests and how much of it leaves, for the stylesheet: it cannot measure them. */
	let place = $state<{ boxed: boolean; rest: number; pad: number; clear: number; line: number; height: number; left: number; right: number; away: number }>();
	/** How much room the wider of the two sides leaves out at each side of the name. */
	let side = $state(0);
	// The page has moved under the buttons, and the title has gone behind them
	let over = $state(false);
	let away = $state(false);

	/** How far the page goes under the buttons before they change. */
	const FEW = 8;
	/** One round button, as tall as the line, and the pill of some. */
	const one = () => parseFloat(token(head!, '--t-appbar-line')) || 44;
	const pillWith = (some: number) => some * one() + (some - 1) * FEW;

	/** The box that leaves the room of the line over what the browser brings into sight. */
	let roomy: HTMLElement | undefined;
	let taken = 0;
	/** Leaves in the box the room of the line, unless the product gave it its own, and says how much it is. */
	function room(box: HTMLElement, line: number) {
		if (roomy !== box) {
			release();
			const own = parseFloat(getComputedStyle(box).scrollPaddingTop);
			if (own) return own;
			roomy = box;
		}
		taken = line;
		keep(!head!.contains(document.activeElement));
		return line;
	}
	/** Its own buttons are in view as they are: while one has the focus the box gives no room, or Safari would take the button to the middle. */
	function keep(on: boolean) {
		if (roomy) roomy.style.scrollPaddingTop = on ? `${taken}px` : '';
	}
	const enter = () => keep(false);
	const leave = () => keep(true);
	function release() {
		if (roomy) roomy.style.scrollPaddingTop = '';
		roomy = undefined;
	}

	function measure() {
		const box = scroller ?? scrollerOf(head!);
		// Where it is with nothing scrolled, wherever the page is now
		head!.style.position = 'static';
		const { top, left, right } = head!.getBoundingClientRect();
		const height = heading!.closest('.t-appbar-title')!.getBoundingClientRect().bottom - top;
		const gone = heading!.getBoundingClientRect().bottom - top - row!.offsetHeight + FEW;
		head!.style.position = '';
		const pad = box ? parseFloat(getComputedStyle(box).paddingTop) : 0;
		const start = box ? box.getBoundingClientRect().top + box.clientTop - box.scrollTop + pad : -window.scrollY;
		const around = head!.parentElement!;
		const page = around.getBoundingClientRect();
		// The line goes from side to side of what the box shows: its border and its scroll bar are out
		const [first, last] = around === box ? [page.left + box.clientLeft, page.left + box.clientLeft + box.clientWidth] : [page.left, page.right];
		const clear = box ? room(box, Math.min(top - start + pad, 24) + row!.offsetHeight + 16) : 0;
		place = { boxed: !!box, clear, rest: top - start, pad, line: row!.offsetHeight, height: Math.max(height, row!.offsetHeight), left: left - first, right: last - right, away: Math.max(FEW, gone) };
		// The title is where these measures put it, not where it was
		tick().then(() => place && look());
	}

	function look() {
		const [bar, line, title] = [head!, row!, heading!].map((one) => one.getBoundingClientRect());
		over = line.top - bar.top > FEW;
		away = over && title.bottom < line.bottom - FEW;
		const arrow = back ? one() : 0;
		if (said()) settle();
		needed = away && list.length > 1 && !said() && written() + (mark?.offsetWidth ? mark.offsetWidth + FEW : 0) > line.width - 2 * (Math.max(arrow, pillWith(Math.min(list.length, MOST))) + FEW);
		// The name that leaves keeps the room it had: the buttons that come back do not cut it on its way out
		if (!away && side) return;
		const widest = Math.max(arrow, needed && !open ? one() : (acts?.offsetWidth ?? 0));
		side = widest && widest + FEW;
	}

	/** On a computer the actions are written, and do not leave as the page scrolls. */
	const said = () => [...(acts?.querySelectorAll<HTMLElement>(':scope>:is(.t-btn,.t-appbar-more)') ?? [])].some((one) => one.offsetWidth);

	/** The most a title asks for at the side of the buttons, and the gap between them. */
	const TITLE = 160;
	const GAP = 12;
	/** The classes that leave one button written, or none. */
	const FEWER = ['t-appbar-acts--none', 't-appbar-acts--one'];
	/** How many are written: a narrow head, as the one beside a side panel, puts in the menu what does not fit. */
	async function fit() {
		if (besideOpen || own || list.length < 2 || !said()) return;
		// All are drawn for a moment, and the title in one line, to know how wide they are
		const hidden = FEWER.filter((one) => acts!.classList.contains(one));
		acts!.classList.remove(...hidden);
		heading!.style.whiteSpace = 'nowrap';
		const [second, first] = [...acts!.querySelectorAll<HTMLElement>(':scope>.t-btn')].map((one) => one.offsetWidth);
		const lead = back ? wide(head!.querySelector('.t-appbar-from>span')!) + ICON : Math.min(TITLE, wide(heading!));
		heading!.style.whiteSpace = '';
		acts!.classList.add(...hidden);
		const line = parseFloat(getComputedStyle(row!).minHeight);
		const room = row!.offsetWidth - lead - GAP;
		const asks = (some: number[]) => [...some, ...(some.length < list.length ? [line] : [])].reduce((sum, one) => sum + FEW + one, -FEW);
		const most = asks([first, second]) <= room ? 2 : asks([first]) <= room ? 1 : 0;
		if (most === texts) return;
		const held = acts!.contains(document.activeElement);
		texts = most;
		await tick();
		// The button that had the focus is in the menu now
		if (held && !(document.activeElement as HTMLElement).offsetWidth) acts?.querySelector<HTMLElement>('.t-appbar-more button')?.focus({ preventScroll: true });
	}

	/** With no way back the title is in the line of the buttons, and goes under them when one of its words, its state or a word of its line does not fit there: nothing is broken nor covered. */
	let under = $state(false);
	function lay() {
		if (back || !acts || !row || !below) return void (under = false);
		// All the buttons count, also while they are one in the menu: the title does not move as the page scrolls
		const buttons = own ? acts.getBoundingClientRect().width : pillWith(Math.min(list.length, MOST));
		const words = [...below.querySelectorAll<HTMLElement>(':scope>p,h1,.t-appbar-mark')].map((one) => {
			const { width, maxWidth, overflowWrap } = one.style;
			Object.assign(one.style, { width: 'min-content', maxWidth: 'none', overflowWrap: 'normal' });
			const least = one.getBoundingClientRect().width;
			Object.assign(one.style, { width, maxWidth, overflowWrap });
			return least;
		});
		// With their fractions: a word that misses by less than a pixel is broken too
		under = Math.max(...words) > row.getBoundingClientRect().width - buttons - GAP;
	}

	/** How wide the name is when nothing cuts it. */
	const written = () => wide(name!);
	function wide(one: HTMLElement) {
		const range = document.createRange();
		range.selectNodeContents(one);
		return range.getBoundingClientRect().width;
	}

	/** The surface while it changes is a layer of its own, out of the buttons by the width of its line, with room for the spring, which goes a little further. */
	const FURTHER = 1.2;
	const LINE = 1;
	const ICON = 24;

	interface Icon {
		node: SVGElement;
		name: string;
		/** From the end of the buttons to its middle. */
		x: number;
		opacity: number;
		scale: number;
	}
	/** The change that is being drawn: what moves, how wide its surface is now, and the icons that leave. */
	let turning: { layer: HTMLElement; pill: HTMLElement; moving: Map<HTMLElement | SVGElement, Animation>; width: () => number; leaving: Pick<Icon, 'node' | 'name'>[] } | undefined;

	const pillOf = () => acts!.querySelector<HTMLElement>('.t-headpill,.t-iconbtn');

	/** The icons as they are drawn now, those that are leaving among them. */
	function icons(): Icon[] {
		const end = acts!.getBoundingClientRect().right;
		const shown = [...acts!.querySelectorAll<SVGElement>(':scope>:not(.t-appbar-more) .t-iconbtn>.t-ico,:scope>.t-iconbtn>.t-ico')].map((node) => ({ node, name: node.parentElement!.getAttribute('aria-label')! }));
		return [...shown, ...(turning?.leaving ?? [])].map(({ node, name }) => {
			const box = node.getBoundingClientRect();
			return { node, name, x: end - (box.left + box.right) / 2, opacity: Number(getComputedStyle(node).opacity), scale: box.width / ICON };
		});
	}

	/** Ends the change at once, where it goes. */
	function settle() {
		if (!turning) return;
		const { layer, pill, moving } = turning;
		turning = undefined;
		for (const [one, movement] of moving) {
			movement.cancel();
			one.style.clipPath = one.style.transform = one.style.opacity = '';
		}
		// The pill has its surface again in the same frame: it does not fade in
		pill.style.transition = 'none';
		layer.remove();
		void getComputedStyle(pill).backgroundColor;
		pill.style.transition = '';
	}

	/** The spring, or the curve of what enters in a browser that cannot draw it: `linear()` came with Safari 17.2. */
	function springy() {
		const spring = token(acts!, '--spring');
		try {
			new KeyframeEffect(null, [], { easing: spring });
			return spring;
		} catch {
			return token(acts!, '--ease-out');
		}
	}

	/** The movement of the action pill when the tab changes: the surface goes to its new width, the icon that leaves shrinks, the one that arrives grows and the one on both sides, in the same place, stays. */
	function turn(from: number, was: Icon[]) {
		const moved = !!turning;
		settle();
		const pill = pillOf()!;
		const to = pill.offsetWidth;
		if (from === to && !moved) return;
		const spring = { duration: milliseconds(token(acts!, '--motion-slide')), easing: springy() };
		const arrive = { duration: milliseconds(token(acts!, '--motion-base')), easing: token(acts!, '--ease-out') };
		const now = icons();
		const layer = document.createElement('span');
		layer.className = 't-appbar-turn';
		layer.setAttribute('aria-hidden', 'true');
		const reach = Math.ceil(Math.max(from, to) * FURTHER);
		layer.style.width = `${reach}px`;
		const fill = layer.appendChild(document.createElement('i'));
		acts!.prepend(layer);
		const moving = new Map<HTMLElement | SVGElement, Animation>();
		const leaving: Pick<Icon, 'node' | 'name'>[] = [];
		// Safari may draw a frame before an animation starts: until it has, each one is held as it starts
		function held(one: HTMLElement | SVGElement, movement: Animation) {
			moving.set(one, movement);
			const free = () => {
				if (turning?.moving === moving) one.style.clipPath = one.style.transform = one.style.opacity = '';
			};
			movement.ready.then(() => requestAnimationFrame(free), () => {});
			return movement;
		}
		function cut(one: HTMLElement, start: string, end: string, timing: KeyframeAnimationOptions) {
			one.style.clipPath = start;
			return held(one, one.animate([{ clipPath: start }, { clipPath: end }], timing));
		}
		function draw(one: SVGElement, start: { opacity: number; transform: string }, end: { opacity: number; transform: string }, timing: KeyframeAnimationOptions) {
			one.style.opacity = `${start.opacity}`;
			one.style.transform = start.transform;
			return held(one, one.animate([{ opacity: start.opacity, transform: start.transform }, { opacity: end.opacity, transform: end.transform }], timing));
		}
		const whole = { opacity: 1, transform: 'none' };
		const small = { opacity: 0, transform: 'scale(.6)' };
		const shape = (width: number, line: number) => `inset(${line}px ${line}px ${line}px ${reach - 2 * LINE - width + line}px round ${one() / 2 + LINE - line}px)`;

		const surface = cut(layer, shape(from, 0), shape(to, 0), { ...spring, fill: 'both' });
		cut(fill, shape(from, LINE), shape(to, LINE), { ...spring, fill: 'both' });
		for (const one of now) {
			const at = was.findIndex((old) => old.name === one.name);
			const [old] = at < 0 ? [] : was.splice(at, 1);
			if (!old) draw(one.node, small, whole, { ...arrive, delay: milliseconds(token(acts!, '--motion-stagger')), fill: 'backwards' });
			else if (old.scale < 0.99 || old.opacity < 1) draw(one.node, { opacity: old.opacity, transform: `scale(${old.scale})` }, whole, spring);
		}
		for (const { node, name, x, opacity, scale } of was) {
			const copy = node.cloneNode(true) as SVGElement;
			copy.style.right = `${x - ICON / 2 + LINE}px`;
			layer.append(copy);
			leaving.push({ node: copy, name });
			draw(copy, { opacity, transform: `scale(${scale})` }, small, { duration: 120, easing: token(acts!, '--ease-in'), fill: 'both' });
		}
		// Each button waits outside until the surface reaches it. The last one is never cut: the menu opens from it
		if (to > from) {
			for (const button of [...pill.children].slice(0, -1) as HTMLElement[]) {
				const at = button.getBoundingClientRect().left - pill.getBoundingClientRect().left;
				cut(button, `inset(0 0 0 ${to - from - at}px)`, `inset(0 0 0 ${-at}px)`, spring);
			}
		}

		turning = { layer, pill, moving, leaving, width: () => from + (to - from) * (surface.effect!.getComputedTiming().progress ?? 1) };
		surface.finished.then(() => turning?.layer === layer && settle(), () => {});
	}

	/** The action that had the focus when the buttons were gathered: it has it again when they come back. */
	let last: string | null = null;
	async function regroup(to: boolean, wanted: () => boolean) {
		// A menu that has just closed is let go first
		await Promise.all((acts!.querySelector('.t-menu-wrap')?.getAnimations() ?? []).map((one) => one.finished.catch(() => undefined)));
		if (!wanted()) return;
		const held = acts!.contains(document.activeElement);
		const seen = !matchMedia('(prefers-reduced-motion:reduce)').matches && !said() ? { width: turning?.width() ?? pillOf()!.offsetWidth, icons: icons() } : undefined;
		if (to) last = held ? document.activeElement!.getAttribute('aria-label') : null;
		gathered = to;
		await tick();
		if (!acts) return;
		if (held) {
			const same = to ? undefined : [...acts.querySelectorAll<HTMLElement>('.t-headpill .t-iconbtn')].find((one) => one.getAttribute('aria-label') === last);
			(same ?? acts.querySelector<HTMLElement>('.t-headpill>:last-child .t-iconbtn,.t-iconbtn[aria-haspopup]'))?.focus({ preventScroll: true });
		}
		if (seen) turn(seen.width, seen.icons);
		else settle();
	}

	$effect(() => {
		// A menu that is open does not change under the finger
		if (open || !acts || needed === gathered) return;
		const to = needed;
		let wanted = true;
		untrack(() => regroup(to, () => wanted));
		return () => {
			if (untrack(() => gathered) !== to) wanted = false;
		};
	});

	const count = $derived(list.length);
	$effect(() => {
		void count;
		// It goes to a width that the pill no longer has
		return settle;
	});

	$effect(() => {
		void [title, list.length, gathered, open];
		untrack(() => place && look());
	});

	$effect(() => {
		void [title, back, list, besideOpen];
		if (!acts || !row || typeof ResizeObserver === 'undefined') return;
		const sizes = new ResizeObserver(fit);
		for (const one of [row, acts]) sizes.observe(one);
		return () => sizes.disconnect();
	});

	$effect(() => {
		void [title, subtitle, status, back, own, list.length];
		if (!acts || !row || !below || typeof ResizeObserver === 'undefined') return void (under = false);
		untrack(lay);
		const sizes = new ResizeObserver(lay);
		for (const one of [row, acts, ...below.querySelectorAll('.t-appbar-mark')]) sizes.observe(one);
		// The letters of the title may arrive later, and are as wide as they are
		document.fonts?.addEventListener('loadingdone', lay);
		return () => {
			sizes.disconnect();
			document.fonts?.removeEventListener('loadingdone', lay);
		};
	});

	/** What scrolls under the line: a box, or the page. */
	let page = $state<Element>();
	/** The title of a list that has arrived here has its place now, with its own buttons. */
	const given = $derived(!!page && lineTaken(page));
	/** How far what arrives has pushed it. */
	const push = $derived(page ? linePushed(page) : 0);
	$effect(() => {
		if (!sticky || !head || !row) return;
		const box = (page = scroller ?? scrollerOf(head) ?? document.documentElement);
		const leave = ownLine(box, row);
		return () => {
			leave();
			page = undefined;
		};
	});

	$effect(() => {
		if (!sticky || !head || !row) return;
		const sizes = new ResizeObserver(measure);
		for (const one of [head, head.parentElement!, row, scroller ?? scrollerOf(head) ?? document.documentElement]) sizes.observe(one);
		// Heard on its way down: a box that scrolls tells nobody around it
		window.addEventListener('scroll', look, { capture: true, passive: true });
		// Both are told before the browser brings into sight what takes the focus
		const bar = head;
		bar.addEventListener('focusin', enter);
		bar.addEventListener('focusout', leave);
		return () => {
			sizes.disconnect();
			window.removeEventListener('scroll', look, { capture: true });
			bar.removeEventListener('focusin', enter);
			bar.removeEventListener('focusout', leave);
			release();
			place = undefined;
			over = away = needed = false;
		};
	});
</script>

{#snippet icon(path: string)}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={path} /></svg>{/snippet}
{#snippet button(action: Action, variant?: 'text')}<IconButton label={action.label} {variant} href={action.href} onclick={action.onclick}>{@render icon(action.icon)}</IconButton>{/snippet}
{#snippet more()}{@render icon(MORE)}{/snippet}
{#snippet menu(triggerClass: string)}
	<Menu label={moreLabel} {triggerClass} trigger={more} items={items(rest)} bind:open onselect={(at) => rest[Number(at)].onclick?.()} />
{/snippet}
{#snippet text(action: Action, variant: 'primary' | 'secondary')}
	{#if action.href !== undefined}
		<a class="t-btn t-btn--{variant} t-btn--small" href={action.href} onclick={action.onclick}>{action.label}</a>
	{:else}
		<Button small {variant} onclick={action.onclick}>{action.label}</Button>
	{/if}
{/snippet}

<header
	bind:this={head}
	class={['t-appbar', back && 't-appbar--back', under && 't-appbar--under', sticky && 't-appbar--sticky', sticky && (scroller || place?.boxed) && 't-appbar--boxed', place && 'is-set', over && 'is-over', away && 'is-away', given && 'is-given', push > 0 && 'is-pushed']}
	style:--t-appbar-push={push || undefined}
	style:--t-appbar-rest={place && `${place.rest}px`}
	style:--t-appbar-pad={place && `${place.pad}px`}
	style:--t-appbar-clear={place?.boxed ? `${place.clear}px` : undefined}
	style:--t-appbar-tail={place && `max(var(--t-appbar-line),${place.line}px)`}
	style:--t-appbar-h={place && `${place.height}px`}
	style:--t-appbar-l={place && `${place.left}px`}
	style:--t-appbar-r={place && `${place.right}px`}
	style:--t-appbar-away={place && `${place.away}px`}
	style:--t-appbar-side={place && `${side}px`}
>
	{#if back || own || list.length || sticky}
		<div bind:this={row} class="t-appbar-row" inert={given}>
			{#if back}<div class="t-appbar-back"><IconButton label={back.label} href={back.href}>{@render icon(ARROW)}</IconButton><a class="t-appbar-from" href={back.href} aria-label={back.label}>{@render icon(ARROW)}<span>{back.name ?? back.label}</span></a></div>{/if}
			<!-- The same title, for the eyes: what is heard is the one under the buttons -->
			{#if sticky}
				<div class="t-appbar-now">
					{#if status}<span bind:this={mark} class="t-appbar-mark" aria-hidden="true">{@render status()}</span>{/if}
					<span bind:this={name} class="t-appbar-name" aria-hidden="true">{title}</span>
				</div>
			{/if}
			{#if own}
				<div bind:this={acts} class="t-appbar-acts">{@render own()}</div>
			{:else if list.length}
				<div bind:this={acts} class={['t-appbar-acts t-appbar-acts--list', FEWER[texts]]}>
					{#if gathered}
						{@render menu('t-iconbtn')}
					{:else if list.length === 1}
						{@render button(list[0])}
					{:else}
						<HeadPill label={actionsLabel}>
							{#each list.slice(0, list.length - rest.length) as action}{@render button(action, 'text')}{/each}
							{#if rest.length}{@render menu('t-iconbtn t-iconbtn--plain')}{/if}
						</HeadPill>
					{/if}
					<!-- The same first two, written, for a computer: only one of the two forms is ever drawn, and heard -->
					{#if list[1]}{@render text(list[1], 'secondary')}{/if}
					{@render text(list[0], 'primary')}
					{#if beside.length}<span class="t-appbar-more"><Menu label={moreLabel} triggerClass="t-iconbtn t-iconbtn--plain" trigger={more} items={items(beside)} bind:open={besideOpen} onselect={(at) => beside[Number(at)].onclick?.()} /></span>{/if}
				</div>
			{/if}
		</div>
	{/if}
	<div bind:this={below} class="t-appbar-title">
		<div class="t-appbar-head">
			<h1 bind:this={heading}>{title}</h1>
			{#if status}<span class="t-appbar-mark">{@render status()}</span>{/if}
		</div>
		{#if subtitle}<p>{subtitle}</p>{/if}
	</div>
</header>
