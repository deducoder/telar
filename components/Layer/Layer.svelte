<script module lang="ts">
	let locks = 0;
	// The open layers, the one on top last: it is the one that answers to the keyboard and takes the focus
	// `wants` is what gives it the focus it did not take when it opened, under a layer that opened with it
	const stack: { id: symbol; within: symbol[]; panel: () => HTMLElement | undefined; wants?: () => void }[] = [];
	// Where the person was when they tapped the veil of a layer that stays open. The tap takes the focus away before the layer is
	// told, so a layer that opens from there would not know what to give it back to
	let left: HTMLElement | null = null;

	// What opened each layer that is on its way out, by its panel, which is still drawn while it leaves: the focus never stays in one
	const leaving = new WeakMap<Element, HTMLElement | null>();
	const isLeaving = (el?: Element | null) => !!el && leaving.has(el);

	/** Where the focus goes back to: what opened a layer or, when that was in a layer that is gone too, what opened that one. */
	function origin(opener: HTMLElement | null): HTMLElement | null {
		let back = opener;
		// Each panel once: two that opened each other would go round for ever
		const seen = new Set<Element>();
		for (;;) {
			const panel = back?.closest('[aria-modal="true"]');
			if (!panel || !leaving.has(panel)) return back;
			if (seen.has(panel)) return null;
			seen.add(panel);
			back = leaving.get(panel) ?? null;
		}
	}

	// The keys a layer already answered: the one under it may hear the same key with the answering one already gone, as when
	// layers that opened together started to listen from the inner one
	const answered = new WeakSet<KeyboardEvent>();

	// While a layer is open the body is fixed where the page was. `overflow: hidden` alone does not stop Safari of an iPhone:
	// a drag on the veil still moves the page, and with the keyboard open it pans the screen over the page to show the field.
	// With nothing to scroll there is nothing to pan. When the last layer closes the page returns to the same place.
	const PINNED = ['overflow', 'position', 'top', 'left', 'right'] as const;
	const PAGE_BAR = '--t-page-bar';
	let saved: Record<(typeof PINNED)[number], string> | undefined;
	let pinnedAt = { left: 0, top: 0 };
	let pinnedHref = '';

	function lock() {
		if (locks++ > 0) return;
		const style = document.body.style;
		saved = Object.fromEntries(PINNED.map((name) => [name, style[name]])) as typeof saved;
		pinnedAt = { left: window.scrollX, top: window.scrollY };
		pinnedHref = location.href;
		const root = document.documentElement;
		const width = root.clientWidth;
		Object.assign(style, { overflow: 'hidden', position: 'fixed', top: `-${pinnedAt.top}px`, left: `-${pinnedAt.left}px`, right: '0px' });
		// With nothing to scroll the page loses its scroll bar, and where the bar takes width (a computer) the page would grow into
		// its place and move everything sideways. It keeps the width it had, and what telar.css fixes to the screen reads --t-page-bar.
		const bar = Math.max(0, root.clientWidth - width);
		if (bar) {
			style.right = `${bar}px`;
			root.style.setProperty(PAGE_BAR, `${bar}px`);
		}
		document.addEventListener('touchstart', press, { passive: true });
		document.addEventListener('touchmove', drag, { passive: false });
		document.addEventListener('touchend', press, { passive: true });
	}

	// A drag of one finger moves only what can scroll inside an open layer in that direction. Anywhere else (the veil, a
	// head, a list already at its end) it is cancelled, or Safari of an iPhone would carry it on to the page. The axis is
	// taken from the first step, so a row that slides sideways keeps sliding at the top of its sheet. A pinch is left alone,
	// and the finger left when it ends is read from where it is.
	let last = { x: 0, y: 0 };
	let axis: 'x' | 'y' | undefined;

	function press(event: TouchEvent) {
		const touch = event.touches[0];
		if (!touch) return;
		last = { x: touch.clientX, y: touch.clientY };
		axis = undefined;
	}

	function drag(event: TouchEvent) {
		if (event.touches.length !== 1) return;
		const touch = event.touches[0];
		const step = { x: touch.clientX - last.x, y: touch.clientY - last.y };
		last = { x: touch.clientX, y: touch.clientY };
		axis ??= Math.abs(step.x) > Math.abs(step.y) ? 'x' : 'y';
		// Once the browser scrolls, its moves cannot be cancelled: there is nothing to decide
		if (event.cancelable && !scrollsInside(event.target, axis, step[axis])) event.preventDefault();
	}

	/** Whether a finger going `step` px along `axis` scrolls something inside an open layer that can still go that way. */
	function scrollsInside(target: EventTarget | null, axis: 'x' | 'y', step: number): boolean {
		const start = target instanceof Element ? target : null;
		// A layer of Telar, or one of the product's own (a palette) that says it is a dialog
		const layer = start?.closest('[aria-modal="true"],[role="dialog"],[role="alertdialog"]');
		if (!layer) return false;
		if (inOwnList(start)) return true;
		// Sideways on a field the finger moves its caret, its selection or the thumb of a range
		if (axis === 'x' && start?.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return true;
		const [overflow, size, view, at] =
			axis === 'y' ? (['overflowY', 'scrollHeight', 'clientHeight', 'scrollTop'] as const) : (['overflowX', 'scrollWidth', 'clientWidth', 'scrollLeft'] as const);
		for (let element: Element | null = start; element; element = element.parentElement) {
			const style = getComputedStyle(element);
			const scrolls = /auto|scroll/.test(style[overflow]) && element[size] > element[view];
			// Right to left a row scrolls from 0 at its start, on the right, to minus its room: read as from its start
			const backwards = axis === 'x' && style.direction === 'rtl';
			const [gone, toward] = backwards ? [-element[at], -step] : [element[at], step];
			// A finger going down shows what is above: it needs room before; going up needs room after.
			const room = toward > 0 ? gone > 0 : toward === 0 || gone + element[view] < element[size] - 1;
			if (scrolls && room) return true;
			if (element === layer) return false;
		}
		return false;
	}

	function unlock() {
		if (--locks > 0 || !saved) return;
		document.removeEventListener('touchstart', press);
		document.removeEventListener('touchmove', drag);
		document.removeEventListener('touchend', press);
		Object.assign(document.body.style, saved);
		document.documentElement.style.removeProperty(PAGE_BAR);
		saved = undefined;
		// A link of the layer to a place of the page (a shortcut of the palette) went there while the body was fixed: the page
		// goes to that place. Otherwise it returns where it was; `instant`, or a page with `scroll-behavior: smooth` shows the trip.
		const went = location.href !== pinnedHref ? placeOf(location.hash) : null;
		if (went) went.scrollIntoView({ behavior: 'instant' });
		else window.scrollTo({ ...pinnedAt, behavior: 'instant' });
	}

	/** The element an address's `#hash` names, if it names one; a hash that is not well written names none. */
	function placeOf(hash: string): HTMLElement | null {
		if (!hash) return null;
		try {
			return document.getElementById(decodeURIComponent(hash.slice(1)));
		} catch {
			return null;
		}
	}

	// Whether the last thing a person did was press a key. A layer opens with its first control focused by script, and a
	// browser draws the focus ring on that, even for a finger that never focused the button that opened it; the ring is
	// for the keyboard, so that control is quiet until a key is pressed.
	let keyboard = false;
	if (typeof document !== 'undefined') {
		document.addEventListener(
			'keydown',
			() => {
				keyboard = true;
				for (const quiet of document.querySelectorAll('[data-quiet]')) quiet.removeAttribute('data-quiet');
			},
			true
		);
		document.addEventListener('pointerdown', () => (keyboard = false), true);
	}

	/** Whether the last thing the person did was press a key, not touch or click. */
	export const byKeyboard = (): boolean => keyboard;

	/** Whether a layer is open: what a shortcut of the page checks before opening another one under or over it. */
	export const layerIsOpen = (): boolean => stack.length > 0;

	/** Whether the layer on top is over a piece: neither the one that holds it nor one that opened inside it. */
	export function isUnder(piece: Element): boolean {
		const top = stack[stack.length - 1]?.panel();
		return !!top && !top.contains(piece) && !piece.contains(top);
	}

	const NESTING = Symbol('layer');

	// A field a phone opens its keyboard for
	const TYPED = 'textarea, input:not([type="button"], [type="submit"], [type="reset"], [type="checkbox"], [type="radio"], [type="range"], [type="file"], [type="color"])';
</script>

<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';
	import { getContext, setContext, tick, untrack } from 'svelte';
	import { easing, milliseconds, token } from '../shared/motion';
	import { focusable, heirOf } from '../shared/focusable';
	import { holdNoRows } from '../shared/in-list';
	import { inOwnList } from '../shared/own-list';
	import { escapeCloses, pressCloses } from '../shared/over-layer';

	interface Props {
		open?: boolean;
		onclose?: () => void;
		role?: 'dialog' | 'alertdialog';
		label?: string;
		labelledby?: string;
		describedby?: string;
		/** The id of the panel, for what takes its name from it. */
		id?: string;
		class?: string;
		style?: string;
		/** The style of the veil, to follow the visible screen like the panel does. */
		veilStyle?: string;
		/**
		 * A strip of the panel's colour, still and fixed on the bottom edge between the veil and the panel. Safari of an iPhone
		 * paints its bottom bar with what reaches that edge and leaves out what moves with `transform`, so while a panel rises
		 * the bar would take the veil.
		 */
		floor?: boolean;
		/** Return `false` to keep the layer open when someone tries to close it: with a tap on the veil or with Escape. */
		beforeclose?: (by: 'veil' | 'escape') => boolean;
		from?: 'right';
		/**
		 * `sheet` rises from below, as 05b Sheets sets it; `panel` fades up,
		 * as a dialog does. Without it the layer just appears.
		 */
		motion?: 'sheet' | 'panel';
		children: Snippet;
	}

	let {
		open = $bindable(false),
		onclose,
		role = 'dialog',
		label,
		labelledby,
		describedby,
		id: panelId,
		class: className = '',
		style,
		veilStyle,
		floor = false,
		beforeclose,
		from,
		motion,
		children
	}: Props = $props();
	holdNoRows();

	// Above the veil and under the panel by its place: the same layer as both, between them.
	const FLOOR = 'position:fixed;left:0;right:0;bottom:0;height:32px;background:var(--surface);pointer-events:none;z-index:var(--z-sheet)';
	let panel = $state<HTMLElement>();
	// The layer this one was written inside, if any: what is drawn in `children` is nested in this panel.
	const parent = getContext<{ panel: () => HTMLElement | undefined; chain: symbol[]; tier: () => number } | undefined>(NESTING);
	const id = Symbol('layer');
	// How high a layer sits: one above the layer it was written in. Read without its panel when it is not drawn yet, as when
	// both open with the page: the effects of the inner one run first.
	function tier(): number {
		if (parent) return parent.tier() + 1;
		const own = panel ? Number.parseInt(getComputedStyle(panel).zIndex, 10) : NaN;
		return Number.isNaN(own) ? 3 : own;
	}
	setContext(NESTING, { panel: () => panel, chain: [...(parent?.chain ?? []), id], tier });

	type Part = 'veil' | 'panel';

	// The Movement table of 05b Sheets, with its values read from the motion tokens of the page, which are 120 ms with less motion.
	// A sheet rises from below (400 slide, --ease-out) and goes back down in 260 (--motion-exit) with --ease-exit, which keeps
	// accelerating; a section enters from the right and leaves the same way, and its veil does not move. A dialog fades in while it
	// rises 8 (200 base, --ease-out) and leaves the way it came, going back down 8 while it fades, faster (150 fast, --ease-in), as
	// 12 Motion sets it. Less motion is only a fade.
	function play(node: Element, part: Part, entering: boolean) {
		if (!motion && !from) return { duration: 0 };
		const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
		if (part === 'veil' && from) return { duration: 0 };
		const rises = !from && motion === 'panel';
		const sheetExit = !entering && !from && !rises;
		const name = entering ? (rises ? 'base' : 'slide') : sheetExit ? 'exit' : rises ? 'fast' : 'base';
		const duration = milliseconds(token(node, `--motion-${name}`));
		const curve = easing(token(node, entering ? '--ease-out' : sheetExit ? '--ease-exit' : '--ease-in'));
		if (calm || part === 'veil') {
			return { duration, easing: curve, css: (t: number) => `opacity:${t}` };
		}
		// The panel moves with the `translate` property, which stacks on the transform it rests in (a centered panel has
		// translate(-50%, -50%)), so nothing is read from the page when the entrance starts.
		if (rises) {
			return { duration, easing: curve, css: (t: number, u: number) => `opacity:${t};translate:0 ${u * 8}px` };
		}
		return { duration, easing: curve, css: (_: number, u: number) => `translate:${from ? `${u * 100}% 0` : `0 ${u * 100}%`}` };
	}

	const enter = (node: Element) => play(node, 'panel', true);
	const leave = (node: Element) => play(node, 'panel', false);
	const veilIn = (node: Element) => play(node, 'veil', true);
	const veilOut = (node: Element) => play(node, 'veil', false);

	// A layer opened inside another one (the section of a Choice in a sheet, a sheet opened from a dialog) cannot stay
	// where it was written: the layer around it moves with `transform`, and a fixed layer inside it would be placed and clipped by
	// that layer, off the screen. It is drawn at the end of the outermost `.telar` of the page instead, above the layer it
	// came from, with what it inherited there: the theme, the accent, `dir`, `lang` and the custom properties of its ancestors.
	// A layer the page writes on its own stays where it was written.
	function portal(node: HTMLElement) {
		let outermost: Element | null = null;
		for (let el = node.parentElement; el; el = el.parentElement) if (el.classList.contains('telar')) outermost = el;
		for (const name of ['data-theme', 'data-accent', 'dir', 'lang']) {
			const value = node.parentElement?.closest(`[${name}]`)?.getAttribute(name);
			if (value) node.setAttribute(name, value);
		}
		// The nearest value wins; the box of a layer around it keeps its own geometry (`--shift`, `--move-time`…) to itself.
		for (let el = node.parentElement; el && el !== outermost; el = el.parentElement) {
			if (el.matches('[aria-modal]')) continue;
			for (const name of Array.from((el as HTMLElement).style ?? [])) {
				if (name.startsWith('--') && !node.style.getPropertyValue(name)) node.style.setProperty(name, (el as HTMLElement).style.getPropertyValue(name));
			}
		}
		const place = () => {
			const above = untrack(tier);
			node.style.setProperty('--z-sheet', String(above));
			node.style.setProperty('--z-dialog', String(above));
		};
		place();
		// The layer under this one may not be drawn yet: once it is, its height is known
		if (!untrack(() => parent!.panel())) void tick().then(place);
		(outermost ?? document.body).append(node);
		// Svelte removes what a layer drew from where it was written; the moved box is removed here, once its exit has played.
		return () => node.remove();
	}

	// What had the focus in this layer when its veil was pressed
	let pressed: HTMLElement | null = null;
	// Whether that press closes what is open over the layer: the click that follows does not close the layer too
	let spent = false;
	function pressVeil() {
		spent = !!panel && pressCloses(panel);
		const now = document.activeElement as HTMLElement | null;
		pressed = now && panel?.contains(now) ? now : null;
	}

	function tapVeil() {
		if (!spent) return close('veil');
		spent = false;
	}

	// The layer stays open after a tap on its veil. A question that opens there takes the focus and gives it back to the field when it
	// closes; the field does not take it before, or a phone would show its keyboard under the question. With no question it goes on in the field.
	async function stay(field: HTMLElement) {
		left = field;
		await tick();
		left = null;
		if (open && stack[stack.length - 1]?.id === id && document.activeElement === document.body) field.focus({ preventScroll: true });
	}

	function close(by: 'veil' | 'escape') {
		const from = by === 'veil' ? pressed : null;
		pressed = null;
		if (beforeclose && beforeclose(by) === false) {
			if (from) void stay(from);
			return;
		}
		open = false;
		onclose?.();
	}

	function focusables(): HTMLElement[] {
		return panel ? focusable(panel) : [];
	}

	// A place that is a stop only to be scrolled (`data-scrolls`) takes the first focus when there is no control
	function firstControl(): HTMLElement | undefined {
		const items = focusables();
		return items.find((one) => !one.hasAttribute('data-scrolls')) ?? items[0];
	}

	function onkeydown(event: KeyboardEvent) {
		if (stack[stack.length - 1]?.id !== id || answered.has(event)) return;
		answered.add(event);
		if (event.key === 'Escape') {
			if (!panel) event.preventDefault();
			if (!panel || !escapeCloses(panel, event)) close('escape');
			return;
		}
		if (event.key !== 'Tab') return;
		const items = focusables();
		if (items.length === 0) {
			event.preventDefault();
			panel?.focus();
			return;
		}
		const first = items[0];
		const last = items[items.length - 1];
		const active = document.activeElement;
		// The layer itself, or a title with the focus, can be before its first control: from there the browser would leave the layer
		const start = active === first || active === panel || (!!panel?.contains(active) && !!(active!.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING));
		if (event.shiftKey && start) {
			event.preventDefault();
			last.focus();
		} else if (!event.shiftKey && active === last) {
			event.preventDefault();
			first.focus();
		} else if (!panel?.contains(active)) {
			event.preventDefault();
			first.focus();
		}
	}

	// A sheet that rises starts below the screen, and Safari of an iPhone scrolls to a field focused there to show it, which
	// leaves the sheet out of sight behind the keyboard. A field is focused with the panel where it ends: an `!important`
	// declaration wins over the entrance, and it is taken out in the same task, so no frame is drawn without it.
	// A dialog that does not fit opens from its start: a button that takes the focus does not scroll it, and a field shows itself.
	function focusFirst(first: HTMLElement) {
		const dialog = motion === 'panel';
		const field = first.matches('input, select, textarea');
		if (!panel || (dialog ? !field : !first.matches(TYPED))) return first.focus({ preventScroll: dialog });
		panel.style.setProperty('translate', 'none', 'important');
		first.focus({ preventScroll: true });
		if (dialog) first.scrollIntoView?.({ block: 'nearest', behavior: 'instant' });
		panel.style.removeProperty('translate');
	}

	$effect(() => {
		if (!open) return;
		const now = document.activeElement as HTMLElement | null;
		const opener = left && now === document.body ? left : now;
		// Opened again before it was gone
		if (panel) leaving.delete(panel);
		lock();
		// A layer written in this one that opened with it is already there: it stays above
		const inside = stack.findIndex((one) => one.within.includes(id));
		const entry: (typeof stack)[number] = { id, within: parent?.chain ?? [], panel: () => panel };
		stack.splice(inside < 0 ? stack.length : inside, 0, entry);
		const enter = () => {
			const first = panel?.querySelector<HTMLElement>('[data-initial]') ?? firstControl() ?? panel;
			if (first) focusFirst(first);
			if (!keyboard) first?.setAttribute('data-quiet', '');
		};
		tick().then(() => {
			if (stack.some((one) => one.within.includes(id))) entry.wants = enter;
			else enter();
		});
		document.addEventListener('keydown', onkeydown);
		return () => {
			document.removeEventListener('keydown', onkeydown);
			stack.splice(stack.findIndex((one) => one.id === id), 1);
			unlock();
			const closing = panel;
			if (closing) leaving.set(closing, opener);
			tick().then(() => {
				// A layer that opened as this one closed keeps the focus it took
				const holds = document.activeElement?.closest('[aria-modal="true"]');
				if (holds && !isLeaving(holds) && !holds.contains(opener)) return;
				// Giving the focus back does not move the page: it may have gone to another place of it meanwhile
				// A focus that code gave to something outside the layer while it closed (a field a dialog takes the person back to) stays.
				const now = document.activeElement;
				if (now && now !== document.body && !isLeaving(holds)) return;
				// A layer that opened under this one has no control that opened this one: it takes the focus now
				const under = stack[stack.length - 1];
				if (under?.wants) {
					under.wants();
					under.wants = undefined;
					return;
				}
				heirOf(origin(opener))?.focus({ preventScroll: true });
			});
		};
	});
</script>

{#snippet layer()}
	<!-- A press that closes a menu leaves the focus where the menu gives it back -->
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
	<div class="t-veil" style={veilStyle} in:veilIn|global out:veilOut|global onpointerdowncapture={pressVeil} onmousedown={(event) => spent && event.preventDefault()} onclick={tapVeil}></div>
	{#if floor}<div aria-hidden="true" style={FLOOR}></div>{/if}
	<div
		bind:this={panel}
		id={panelId}
		class={className}
		in:enter|global
		out:leave|global
		data-from={from}
		{role}
		aria-modal="true"
		aria-label={label}
		aria-labelledby={labelledby}
		aria-describedby={describedby}
		{style}
		tabindex="-1"
	>
		{@render children()}
	</div>
{/snippet}

{#if open}
	{#if parent}
		<div class="telar" style="display:contents" {@attach portal}>{@render layer()}</div>
	{:else}
		{@render layer()}
	{/if}
{/if}
