<script lang="ts">
	import '../shared/hold.js';
	import { getContext, setContext, tick, untrack, type Snippet } from 'svelte';
	import Layer, { byKeyboard } from '../Layer/Layer.svelte';
	import { deck, full, register, sections, type Hand, type LeavesBy } from './sections.svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { shape } from './morph';
	import { release, EXPAND_DISTANCE, CLOSE_SPEED } from '../shared/sheet-drag';
	import { contentArrives, contentLeaves } from '../shared/content-change';
	import { inOwnList } from '../shared/own-list';
	import { easing, milliseconds, token } from '../shared/motion';
	import { focusable } from '../shared/focusable';
	import { WITHIN } from '../shared/in-sheet';
	import { reach } from '../shared/reach.svelte';

	interface Props {
		open?: boolean;
		size?: 'half' | 'full';
		/** What a screen reader calls it. It is not drawn. Without it, the title. */
		label?: string;
		/** Over the content, always in sight, in place of the head that Telar draws. It is dragged as that one. */
		header?: Snippet;
		/** Under the content, always in sight; the keyboard of a phone covers it. */
		footer?: Snippet;
		title?: string;
		closeLabel?: string;
		/** The name of the back arrow of a section. */
		backLabel?: string;
		/** One more screen of the sheet that is open. A sheet written in the content of another is one by default. */
		section?: boolean;
		/** The action is saving: the sheet does not close until it ends. */
		busy?: boolean;
		/** Before the person closes it or goes back from a section, with how: Escape, a tap out of it, a pull down, or the close or the arrow that Telar draws; `false` keeps it open. A tap out or a pull down asks each section that is open too, the one on top first. It does not hear what the product closes. */
		beforeclose?: (by: 'escape' | 'veil' | 'drag' | 'close') => boolean | void;
		onclose?: () => void;
		/** @internal What goes at the right of the head. No piece of Telar uses it since v0.16.0: not public API. */
		internalHeadEnd?: Snippet;
		/** @internal The status of a detail sheet, first in the detail line of its head. No piece of Telar uses it since v0.16.0: not public API. */
		internalHeadStatus?: Snippet;
		/** @internal A detail sheet, 24 under its head (`t-sheet--detail`). No piece of Telar uses it since v0.16.0: not public API. */
		internalDetail?: boolean;
		/** What scrolls when it does not fit. */
		children: Snippet;
	}

	/** A sheet has the head of the product and a name, or the title and the close that Telar draws. */
	type Kind = { header: Snippet; label: string; title?: undefined; closeLabel?: undefined } | { header?: undefined; title: string; closeLabel: string };

	let {
		open = $bindable(false),
		size = $bindable('half'),
		label,
		header,
		footer,
		title,
		closeLabel,
		backLabel = 'Regresar',
		section: asked,
		busy = false,
		beforeclose,
		onclose,
		internalHeadEnd,
		internalHeadStatus,
		internalDetail = false,
		children
	}: Props & Kind = $props();

	const name = $derived(label ?? title ?? '');

	// A sheet written in the content of another is one more screen of it, a section, unless `section` says otherwise:
	// opened as a sheet of its own it would close the one it lives in, and itself with it.
	// A screen opened from a section goes where that section went: handed with it to the sheet under it, or, when the section
	// drew a layer of its own (it opened with that sheet, as a page loads at its address), as one more layer over it.
	const host = getContext<{ hand: () => Hand | undefined; alone: () => boolean; chain: string[] } | undefined>(WITHIN);
	const uid = $props.id();
	setContext(WITHIN, { chain: [...(host?.chain ?? []), uid], hand: () => (section ? hand : undefined), alone: () => section && open && !handed });
	const section = $derived(asked ?? host !== undefined);

	// A section that opens while a sheet is open does not draw a layer over it: it hands its head to that sheet and takes its
	// content to the frame of the sheet, which stays where it is. Decided once, when the section opens.
	let handed = $state(false);
	// A section with a layer of its own that seems not to fit is not drawn until it is taken in: one that is refused is never seen,
	// not even leaving. One that closes as this one opens may still be counted here, so it is decided when it is taken in.
	let drawn = $state(true);
	let latched = false;
	let pane = $state<HTMLElement>();
	let headerZone = $state<HTMLElement>();
	let footZone = $state<HTMLElement>();
	const reading = reach();

	// Open and not on its way out: a section that the product stops drawing keeps `open` while its exit plays, and Svelte marks
	// what it drew as inert from the moment it starts to leave until it is taken out, or comes back.
	const hand: Hand = {
		get open() {
			return open && !(handed ? pane : sheetPanel)?.inert;
		},
		get host() {
			return host?.hand();
		},
		get label() {
			return name;
		},
		get title() {
			return title;
		},
		get free() {
			return header !== undefined;
		},
		get backLabel() {
			return backLabel;
		},
		get busy() {
			return busy;
		},
		get pane() {
			return pane;
		},
		get header() {
			return headerZone;
		},
		get foot() {
			return footZone;
		},
		may: (by) => may(by),
		back: (by) => attempt(by),
		close: () => finish(true)
	};
	$effect.pre(() => {
		if (open && !latched) {
			latched = true;
			handed = section && untrack(() => deck.rooted && !host?.alone());
			drawn = !section || handed || !untrack(() => full(hand));
		} else if (!open && latched) {
			latched = false;
		}
	});
	// What takes this section out of the sheet that shows it.
	let leave: (() => void) | undefined;
	$effect(() => {
		if (!open || !handed) return;
		const drop = deck.add(hand);
		if (!drop) return untrack(refuse);
		leave = drop;
		return () => {
			drop();
			if (leave === drop) leave = undefined;
		};
	});
	// What this sheet shows: only a sheet that is open holds sections, and only its own.
	const held = $derived(section || !open ? [] : deck.handsOf(uid));
	const top = $derived(held[held.length - 1]);
	// What the sheet shows is not always what was asked: a change plays first, so the old content leaves before the new one is
	// drawn. `top` is the last step asked; `seen` is the section that is drawn now, and none is this sheet (12 Motion, Patterns).
	let seen = $state.raw<Hand>();
	// What the head shows: the section drawn, or this sheet.
	const head = $derived(seen ?? hand);

	// The content of a section is drawn where the product wrote it, so it keeps its context and its state; here it is taken to
	// the frame of the sheet, as a child of the dialog, where the styles of the body find it.
	function carry(node: HTMLElement, put: (frame: HTMLElement) => void) {
		const frame = untrack(() => deck.panel);
		if (!frame) return false;
		// A themed region the section was written in (a `.telar` that moves with the sheet) stays behind: its theme, accent,
		// direction, language and custom properties go with the pane, as Layer does with a layer it takes out of the region.
		let region = false;
		for (const name of ['data-theme', 'data-accent', 'dir', 'lang']) {
			const from = node.parentElement?.closest(`[${name}]`);
			if (from && from !== frame && frame.contains(from)) {
				node.setAttribute(name, from.getAttribute(name)!);
				region = true;
			}
		}
		for (let el = node.parentElement; el && el !== frame; el = el.parentElement) {
			for (const name of Array.from((el as HTMLElement).style ?? [])) {
				if (name.startsWith('--') && !node.style.getPropertyValue(name)) node.style.setProperty(name, (el as HTMLElement).style.getPropertyValue(name));
			}
		}
		if (region) node.classList.add('telar');
		put(frame);
		return true;
	}
	function teleport(node: HTMLElement) {
		if (!carry(node, (frame) => frame.append(node))) return;
		pane = node;
		// Svelte removes what it drew from where it was written, not from where it was taken.
		return () => {
			node.remove();
			pane = undefined;
		};
	}
	// The head of a section goes where the one of the sheet is and its foot right after its content, so Tab finds them in that order.
	function teleportHeader(node: HTMLElement) {
		if (!carry(node, (frame) => frame.querySelector(':scope > .grab')!.after(node))) return;
		headerZone = node;
		return () => {
			node.remove();
			headerZone = undefined;
		};
	}
	function teleportFoot(node: HTMLElement) {
		if (!carry(node, (frame) => (untrack(() => pane) ? untrack(() => pane)!.after(node) : frame.append(node)))) return;
		footZone = node;
		return () => {
			node.remove();
			footZone = undefined;
		};
	}
	// A section with a sheet under it sits where that sheet sits; one opened from the page (nothing under it) measures its content.
	const stage = $derived(!section || sections.under !== undefined);

	// The visible screen can end above the layout or below it (the browser bar coming and going): a sheet that sits on the
	// bottom edge, and its veil, follow the bottom edge of the visible screen in both directions. The phone keyboard is another
	// thing: a sheet on a phone (`stage`) stays where it is and as tall as it is, its head in sight, and only its body makes room
	// for the keyboard. Safari shrinks `innerHeight` too and scrolls the view, so what the keyboard covers is measured against the
	// tallest screen seen while the sheet is open, never against the `innerHeight` of the moment. Where a mouse is the main pointer no
	// keyboard shrinks the window: a shorter one is a window the person made smaller, so there the screen is the `innerHeight` of the moment.
	// More than this much of the screen taken at the bottom is a keyboard, not a bar of the browser (as in FlowScreen).
	const KEYBOARD = 150;
	// Only a field that takes text brings the keyboard: without one, a shorter screen is a turned phone or a smaller window.
	const NOT_TEXT = '[type="checkbox"],[type="radio"],[type="button"],[type="submit"],[type="reset"],[type="range"],[type="color"],[type="file"],[type="image"],[type="hidden"]';
	const KEYED = `input:not(${NOT_TEXT}),textarea,[contenteditable]:not([contenteditable="false"])`;
	let viewed = $state<{ inner: number; height: number; offsetTop: number; seen: number; typing: boolean }>();
	let rest = $state(0);
	let across = 0;
	let bounds = $state<HTMLElement>();
	const sheetPanel = $derived(bounds?.closest<HTMLElement>('[role="dialog"]'));

	$effect(() => {
		const visual = window.visualViewport;
		if (!open || handed || !visual) return;
		const follow = (to: Element | null = document.activeElement) => {
			// A phone that turns starts its tallest screen again.
			const same = window.innerWidth === across && !window.matchMedia?.('(pointer: fine)').matches;
			const tallest = Math.max(same ? untrack(() => rest) : 0, window.innerHeight);
			rest = tallest;
			across = window.innerWidth;
			// A pinch zoom shrinks the visible screen by its scale: that is not a keyboard.
			const seen = visual.height * (visual.scale || 1);
			const typing = !!to?.matches(KEYED);
			if (!typing && untrack(() => covered) > 0) closingKeys = true;
			else if (typing || tallest - seen <= KEYBOARD) closingKeys = false;
			viewed = { inner: window.innerHeight, height: visual.height, offsetTop: visual.offsetTop, seen, typing };
		};
		const looked = () => follow();
		// Safari says the view grew only once the keyboard is gone: what a field takes is known from the focus, at once, so the room
		// of the keyboard goes with the field and not after it. Only a change of it is followed: the rest waits for the view.
		const moved = (to: Element | null) => {
			if (untrack(() => viewed?.typing) !== !!to?.matches(KEYED)) follow(to);
		};
		const entered = () => moved(document.activeElement);
		const left = (event: FocusEvent) => moved(event.relatedTarget instanceof Element ? event.relatedTarget : null);
		follow();
		visual.addEventListener('resize', looked);
		visual.addEventListener('scroll', looked);
		document.addEventListener('focusin', entered);
		document.addEventListener('focusout', left);
		return () => {
			visual.removeEventListener('resize', looked);
			visual.removeEventListener('scroll', looked);
			document.removeEventListener('focusin', entered);
			document.removeEventListener('focusout', left);
			closingKeys = false;
			viewed = undefined;
			rest = 0;
		};
	});
	// How much of the screen the keyboard covers, from the bottom of the screen without it; 0 with no keyboard.
	const covered = $derived.by(() => {
		if (!viewed?.typing) return 0;
		const keys = Math.round(rest - viewed.seen);
		return keys > KEYBOARD ? keys : 0;
	});
	const keyed = $derived(covered > 0);
	// A keyboard that closes still shrinks the view until it is gone: the sheet does not rise over it meanwhile.
	let closingKeys = $state(false);
	// The field a tap gave the focus to, until no field has it. A tap on it again, with or without a keyboard measured (a keyboard
	// of its own, one that is still coming), is the browser's and moves the cursor.
	let tappedField = $state<HTMLElement>();
	// From that tap on, before the keyboard can be measured and while it is open, a sheet on a phone is held from its top at the
	// height it had: what Safari does to the view while the keyboard comes, and a layout that it shrinks, move nothing.
	const still = $derived(stage && (covered > 0 || !!tappedField));
	// How far the bottom edge of the visible screen is from the bottom of the layout. A sheet held still does not follow it, and
	// no sheet goes below the layout while the keyboard is open.
	const lift = $derived.by(() => {
		if (!viewed || still || closingKeys) return 0;
		const taken = Math.round(viewed.inner - viewed.height - viewed.offsetTop);
		return covered ? Math.max(0, taken) : taken;
	});

	// With the keyboard open, the field being typed in shows whole between the head and the top of the keyboard, also when the
	// focus moves to another field with the arrows of the keyboard. Only the body that holds it scrolls, smoothly and only as far
	// as needed: the sheet and the page stay where they are.
	const ROOM = 16;
	const seenEnd = $derived(viewed ? viewed.offsetTop + viewed.height : 0);
	// A body held out of the view for a tap (`focusStill`) is measured once it is back.
	let hiding = false;
	// The one look again that is waiting, so a new scroll replaces it instead of piling up.
	let pending: (() => void) | undefined;
	function bring(field: Element | null, again = true) {
		const panel = sheetPanel;
		if (!covered || hiding || !panel || !(field instanceof HTMLElement)) return;
		const body = field.closest<HTMLElement>('.body');
		if (!body || !panel.contains(body) || field === body) return;
		const head = headOf(untrack(() => seen))?.getBoundingClientRect().bottom ?? 0;
		const end = seenEnd;
		const { top, bottom } = field.getBoundingClientRect();
		const by = bottom > end - ROOM ? bottom - (end - ROOM) : top < head + ROOM ? top - (head + ROOM) : 0;
		if (!by) return;
		body.scrollBy({ top: by, behavior: 'smooth' });
		// The browser may scroll the focused field into the layout on its own and cut this scroll short, or never start it (WebKit
		// does): once the scroll ends, or after a while where `scrollend` does not come, the field is looked at once more.
		if (!again) return;
		pending?.();
		const ended = () => {
			body.removeEventListener('scrollend', ended);
			clearTimeout(late);
			pending = undefined;
			if (document.activeElement === field) bring(field, false);
		};
		const late = setTimeout(ended, 500);
		body.addEventListener('scrollend', ended);
		pending = () => {
			body.removeEventListener('scrollend', ended);
			clearTimeout(late);
		};
	}
	$effect(() => {
		if (!covered) return;
		// The keyboard that opens, or changes, may cover the field that has the focus. It is brought in the next frame, once the
		// body has the room of the keyboard: a scroll asked before that stops where the body ended. Only a change of what is seen
		// brings it: a view that just moves leaves the body where the person scrolled it.
		void seenEnd;
		const frame = requestAnimationFrame(() => bring(document.activeElement));
		return () => cancelAnimationFrame(frame);
	});
	$effect(() => {
		const panel = sheetPanel;
		if (!panel || !keyed) return;
		const focused = (event: FocusEvent) => bring(event.target as Element);
		panel.addEventListener('focusin', focused);
		return () => {
			panel.removeEventListener('focusin', focused);
			pending?.();
			pending = undefined;
		};
	});

	// A sheet on a phone is always as tall as an expanded one (24 from the top) and moves only with `transform`: medium
	// is that sheet sitting lower, so the height never animates (05b Sheets, 12 Motion).
	const EXTENDED_TOP = 24;
	// How far down it sits, in px, while a hand holds it.
	let shift = $state<number>();
	let drag: { startY: number; startAt: number; fromBody: boolean; base: number; target: HTMLElement; pointer: number; captured: boolean; mouse: boolean } | undefined;
	// A whole pixel: on a fraction, Safari of an iPhone draws what sticks to the top of the body a sliver apart from what scrolls under it.
	const mediumShift = () => Math.round(window.innerHeight / 3) - EXTENDED_TOP;
	// In a low window (a phone on its side, a large zoom) two thirds of it leave no room between a head and a foot that stay: a sheet with
	// zones, or that holds a section with them, has one height there, expanded. It starts where a Dialog scrolls whole. The form of v0.14.0 keeps its two.
	const low = new MediaQuery('max-height: 440px');
	const single = $derived(stage && !section && low.current && (!!header || !!footer || held.some((one) => one.free || !!one.foot)));
	const stands = $derived(single ? 'full' : size);
	const level = $derived(section ? sections.under : stands);

	$effect(() => {
		if (!open || section) return;
		const now = stands;
		untrack(() => (sections.under = now));
	});
	$effect(() => {
		if (!open || section) return;
		const dialog = bounds?.closest<HTMLElement>('[role="dialog"]');
		if (!dialog) return;
		const release = deck.claim(uid, dialog);
		return () => {
			release();
			sections.under = undefined;
		};
	});
	// Where the focus was when a section took the place of the sheet comes back with it, and the focus goes into the section
	// while it shows. The content of the sheet stays mounted, so what was typed and how far it was scrolled stay too.
	// The control that opened each section: going back from it focuses that control again.
	const openers = new Map<Hand, HTMLElement | null>();
	let shown: Hand | undefined;
	$effect(() => {
		if (section) return;
		const now = seen;
		void now?.pane;
		untrack(() => {
			const was = shown;
			shown = now;
			if (now && now !== was && !openers.has(now)) openers.set(now, document.activeElement as HTMLElement | null);
			const left = was && was !== now && !held.includes(was) ? was : undefined;
			const back = left ? openers.get(left) : undefined;
			if (left) openers.delete(left);
			void tick().then(() => {
				if (back?.isConnected) back.focus({ preventScroll: true });
				else if (now) {
					const zones = [now.pane, now.header, now.foot].filter((one) => one !== undefined);
					const first = zones.map((one) => one.querySelector<HTMLElement>('[data-initial]')).find(Boolean) ?? zones.flatMap(focusable)[0];
					// A field focused by code looks as being edited, and a phone opens no keyboard for it: after a tap the section
					// itself takes the focus, quiet, and the field waits for the finger. With the keyboard the field takes it.
					const body = now.pane;
					if (first && body && !byKeyboard() && typed(first)) {
						body.tabIndex = -1;
						body.setAttribute('data-quiet', '');
						body.focus({ preventScroll: true });
					} else if (first) {
						first.focus({ preventScroll: true });
						// As in a layer: a control focused by script shows no ring until a key is pressed.
						if (!byKeyboard()) first.setAttribute('data-quiet', '');
					}
				}
			});
		});
	});
	// Only the section on top shows; the others wait under it.
	$effect(() => {
		if (section) return;
		for (const one of held) {
			if (one.pane) one.pane.style.display = one !== seen ? 'none' : '';
			for (const zone of [one.header, one.foot]) if (zone) zone.style.display = one !== seen ? 'none' : '';
		}
	});

	// The microanimations of a change of content play only after the person asks for it, never when the sheet opens. A tap during
	// one cancels it and the sheet goes to the last step asked at once: nothing waits.
	let titles = $state<HTMLElement>();
	let icon = $state<SVGElement>();
	let bar = $state<HTMLElement>();
	// Whether the head has something at its right.
	const acts = (one: Hand | undefined) => !one && !!internalHeadEnd;
	// An icon, not text, so it may also change its size a little as it appears or goes away.
	const ACTION_SCALE = 0.8;
	// How far the close has turned into the arrow: 0 is the close and 1 the arrow, with three bars of one thickness in between.
	// A section that is drawn on its own starts as the arrow.
	let turned = $state(untrack(() => (section ? 1 : 0)));
	let turnedTo = untrack(() => turned);
	let turning = 0;

	function turnTo(to: number, duration: number, curve: (t: number) => number = (t) => t) {
		cancelAnimationFrame(turning);
		const from = turned;
		turnedTo = to;
		// A tap in the middle turns it back from where it is, in the time that is left of the way.
		const time = duration * Math.abs(to - from);
		if (!time) {
			turned = to;
			return;
		}
		const start = performance.now();
		const frame = (now: number) => {
			const t = Math.min(1, (now - start) / time);
			turned = t >= 1 ? to : from + (to - from) * curve(t);
			if (t < 1) turning = requestAnimationFrame(frame);
		};
		turning = requestAnimationFrame(frame);
	}

	// The close turns into the arrow, or the arrow into the close, as soon as the step is asked, while the content changes. With
	// less motion, or where nothing can animate, the icon changes at once and fades.
	function morph(to: number, frame?: HTMLElement) {
		if (turnedTo === to) return;
		const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
		if (!frame?.animate) return turnTo(to, 0);
		if (calm) {
			turnTo(to, 0);
			icon?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: milliseconds(token(frame, '--motion-fast')), easing: token(frame, '--ease-out') });
			return;
		}
		turnTo(to, milliseconds(token(frame, '--motion-slide')), easing(token(frame, '--ease-out')));
	}
	let requested: Hand | undefined;
	let depth = 0;
	let started = false;
	let step = 0;
	let moving: Animation[] = [];
	let changing = false;

	const bodyOf = (one: Hand | undefined) => (one ? one.pane : bounds);
	const headOf = (one: Hand | undefined) => ((one ?? hand).free ? (one ?? hand).header : bar);
	const freeOf = (one: Hand | undefined) => (one ?? hand).free;
	// What moves with a change of content. The heads of two screens that Telar draws are one, and only what they say changes; the
	// one of the product comes and goes whole, and so does the one of Telar next to it.
	const partsOf = (one: Hand | undefined, whole: boolean) =>
		[bodyOf(one), ...(whole ? [headOf(one)] : [titles?.querySelector('h4'), titles?.querySelector('span')]), (one ?? hand).foot].filter((part): part is HTMLElement => !!part);

	function stop() {
		const was = changing;
		step++;
		for (const one of moving) one.cancel();
		moving = [];
		changing = false;
		return was;
	}

	// What is drawn goes to the new step with no animation; a section that was left stays out of the layout.
	function cut(next: Hand | undefined) {
		const was = seen;
		if (was && was !== next && !held.includes(was) && was.pane) for (const one of [was.pane, was.header, was.foot]) if (one) one.style.display = 'none';
		seen = next;
		// With no head of Telar in sight the icon has nothing to turn from
		if (freeOf(was) || freeOf(next)) turnTo(next ? 1 : 0, 0);
	}

	function change(next: Hand | undefined) {
		const forward = held.length > depth;
		depth = held.length;
		requested = next;
		const was = seen;
		const frame = bounds?.closest<HTMLElement>('[role="dialog"]');
		const whole = freeOf(was) || freeOf(next);
		if (!whole) morph(next ? 1 : 0, frame);
		const leaving = partsOf(was, whole);
		if (stop() || !frame?.animate || !bodyOf(was) || next === was) return cut(next);
		const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
		const side = forward ? 1 : -1;
		const fast = milliseconds(token(frame, '--motion-fast'));
		const stagger = milliseconds(token(frame, '--motion-stagger'));
		const mine = ++step;
		changing = true;
		moving = leaving.map((one) => contentLeaves(one, side));
		// An action that stays does not move or animate; one that goes away fades out while the content leaves.
		const cell = whole ? undefined : bar?.lastElementChild;
		if (cell && acts(was) && !acts(next)) {
			const shown = getComputedStyle(cell).opacity;
			const shrunk = calm ? [{ opacity: shown }, { opacity: 0 }] : [{ opacity: shown, transform: 'none' }, { opacity: 0, transform: `scale(${ACTION_SCALE})` }];
			moving.push(cell.animate(shrunk, { duration: fast, easing: token(frame, '--ease-in'), fill: 'forwards' }));
		}
		const out = moving;
		void Promise.all(out.map((one) => one.finished))
			.then(async () => {
				if (mine !== step) return;
				cut(next);
				await tick();
				if (mine !== step) return;
				for (const one of out) one.cancel();
				const entering = partsOf(next, whole).map((one) => contentArrives(one, side, one.parentElement === titles && one.tagName === 'SPAN' ? stagger : 0));
				const arrives = whole ? undefined : bar?.lastElementChild;
				if (arrives && !acts(was) && acts(next)) {
					const shown = getComputedStyle(arrives).opacity;
					const grown = calm ? [{ opacity: 0 }, { opacity: shown }] : [{ opacity: 0, transform: `scale(${ACTION_SCALE})` }, { opacity: shown, transform: 'none' }];
					entering.push(arrives.animate(grown, { duration: fast, easing: token(frame, '--ease-out'), fill: 'backwards' }));
				}
				moving = entering;
				await Promise.all(moving.map((one) => one.finished));
				if (mine !== step) return;
				moving = [];
				changing = false;
			})
			.catch(() => {});
	}

	$effect(() => {
		if (section) return;
		const next = top;
		const live = open;
		untrack(() => {
			if (!live) {
				stop();
				turnTo(0, 0);
				seen = requested = undefined;
				depth = 0;
				started = false;
				return;
			}
			if (!started) {
				started = true;
				seen = requested = next;
				depth = held.length;
				turnTo(next ? 1 : 0, 0);
				return;
			}
			if (next !== requested) change(next);
		});
	});
	$effect(() => () => {
		stop();
		cancelAnimationFrame(turning);
	});

	/** A fourth section does not open: the three under it stay as they were, and the product hears that this one is closed. */
	function refuse() {
		finish(true);
		if ((import.meta as { env?: { DEV?: boolean } }).env?.DEV) console.warn(`Sheet: «${name}» did not open. A sheet holds up to three sections, one after the other.`);
	}

	function finish(force = false) {
		if (busy && !force) return;
		open = false;
		// A product that draws a section only while it is open takes it away in `onclose`, and what is taken away no longer
		// answers to `open`: the sheet under it is told here, while the content that leaves is still there to move.
		leave?.();
		onclose?.();
	}

	/** The arrow and Escape: with a section on top they go back one step, otherwise the sheet closes. */
	function dismiss(by: LeavesBy) {
		if (top) top.back(by);
		else attempt(by);
	}

	/** A pull down and the veil hide: the whole sheet closes from any section, unless it or a section is busy. The product
	 * is asked for each screen, the one on top first. Says whether it closes. */
	const sectionBusy = () => held.some((one) => one.busy);
	function hide(by: LeavesBy) {
		if (busy || sectionBusy()) return false;
		if (![...held].reverse().every((one) => one.may(by)) || !may(by)) return false;
		finish();
		return true;
	}

	const may = (by: LeavesBy) => beforeclose?.(by) !== false;

	function attempt(by: LeavesBy) {
		if (busy || !may(by)) return;
		finish();
	}

	$effect(() => {
		if (!open) return;
		if (section && handed) return;
		const drop = register({ section, id: uid, within: host?.chain ?? [], hand, close: finish });
		if (drop) drawn = true;
		else untrack(refuse);
		return drop;
	});

	// Pulling up has to resist: the sheet moves a quarter of what the finger moves (12 Motion, Rules).
	const PULL_RESISTANCE = 4;
	// After letting go it returns with the spring, as what the hand moved does; stepping aside keeps its ease.
	let sprung = $state(false);
	// A pointer has to move this far before it is a drag and not a tap on the header.
	const SLOP = 4;

	function follow(delta: number) {
		const raw = (stands === 'full' ? 0 : mediumShift()) + delta;
		shift = raw < 0 ? raw / PULL_RESISTANCE : raw;
	}

	// What letting go does: a medium sheet closes, stays or expands; an expanded one stays or goes back to medium, or closes when it has no medium.
	function drop(delta: number, elapsed: number) {
		sprung = true;
		if (single || size === 'half') {
			const verdict = release(delta, single ? window.innerHeight - EXTENDED_TOP : window.innerHeight * (2 / 3), elapsed);
			if (verdict === 'close') {
				// It leaves from where it was let go, unless it stays: for a question, a save or the product.
				if (!hide('drag')) shift = undefined;
				return;
			}
			shift = undefined;
			if (verdict === 'expand' && !single) chosen('full');
			return;
		}
		shift = undefined;
		if (delta > EXPAND_DISTANCE || delta / Math.max(elapsed, 1) > CLOSE_SPEED) chosen('half');
	}
	// The hand changed the height: leaving a field keeps it. A hand that lets the sheet go back where it was changes nothing.
	function chosen(next: 'half' | 'full') {
		grewForTyping = false;
		size = next;
	}

	$effect(() => {
		if (open) untrack(() => (shift = undefined));
	});

	/** What the pointer is on, inside the content, moves by itself (`touch-action: none`), as an image being framed, or is the open list of a `select`: its drag is not the sheet's. */
	function taken(target: EventTarget | null, content: Element) {
		if (inOwnList(target)) return true;
		for (let one = target instanceof Element ? target : null; one && one !== content; one = one.parentElement) {
			if (getComputedStyle(one).touchAction === 'none') return true;
		}
		return false;
	}

	function down(event: PointerEvent, fromBody = false) {
		// A mouse on the content selects its text and scrolls with its wheel: it only drags the sheet by its handle and its head
		if (section || (fromBody && event.pointerType === 'mouse') || taken(event.target, event.currentTarget as Element)) return;
		sprung = false;
		const target = event.currentTarget as HTMLElement;
		if (fromBody && target.scrollTop > 0) return;
		drag = { startY: event.clientY, startAt: performance.now(), fromBody, base: 0, target, pointer: event.pointerId, captured: false, mouse: event.pointerType === 'mouse' };
	}

	// Safari scrolls the view to the field that takes the focus, and the page behind the sheet is seen moving. A tap on a field
	// that has no focus yet gives it the focus here instead, with the body out of the view for that moment so the browser finds
	// nothing to scroll to; the body comes back in the next frame and only it scrolls, to show the field. A tap on the field being
	// typed in is the browser's, so the cursor moves where the finger is; one on a field that code focused brings the keyboard.
	const TAP_SLOP = 10;
	// Read-only fields and the ones with a picker of the browser keep their click: a product often opens its own picker on it.
	const PICKER = '[type="date"],[type="time"],[type="datetime-local"],[type="month"],[type="week"],[aria-haspopup="dialog"]';
	const TEXT = `input:not([readonly],:disabled,${NOT_TEXT},${PICKER}),textarea:not([readonly],:disabled),[contenteditable]:not([contenteditable="false"])`;
	function typed(target: EventTarget | null) {
		return (target instanceof Element ? target.closest<HTMLElement>(TEXT) : null) ?? undefined;
	}
	// Leaving the field and coming back to it in the same tap, so a field focused by code brings the keyboard, is no news for the
	// product: its blur and focus are not heard, and what it checks on leaving a field does not run before anything was typed.
	const UNHEARD = ['blur', 'focusout', 'focus', 'focusin'];
	const unheard = (event: Event) => event.stopImmediatePropagation();
	function focusStill(body: HTMLElement, field: HTMLElement) {
		tappedField = field;
		grow();
		hiding = true;
		body.style.transform = 'translateY(-2000px)';
		const again = field === document.activeElement;
		if (again) for (const type of UNHEARD) window.addEventListener(type, unheard, true);
		try {
			if (again) field.blur();
			field.focus({ preventScroll: true });
		} finally {
			if (again) for (const type of UNHEARD) window.removeEventListener(type, unheard, true);
		}
		requestAnimationFrame(() => {
			body.style.transform = '';
			hiding = false;
			bring(field);
		});
	}
	// A medium sheet on a phone expands when a field that takes text is tapped, or when the keyboard opens, so what is typed has
	// room, and goes back to medium once no field has the focus. A focus given by code (a section that opens) brings no keyboard
	// and moves nothing. Going from one field to another keeps it expanded; a sheet that was already expanded stays so, and one
	// whose height the hand changed while typing keeps the height it was given.
	let grewForTyping = false;
	function grow() {
		if (section || !stage || grewForTyping || size !== 'half') return;
		grewForTyping = true;
		size = 'full';
	}
	/** No field has the focus any more: what typing held is let go. */
	function forget() {
		tappedField = undefined;
		grewForTyping = false;
	}
	$effect(() => {
		if (!keyed) return;
		const now = document.activeElement;
		if (now && sheetPanel?.contains(now)) untrack(grow);
	});
	$effect(() => {
		const panel = sheetPanel;
		if (!panel || section) return;
		let look = 0;
		// A press out of the sheet takes the focus away before the veil is told, and what it opens takes it after: nothing is decided until
		// it is let go. `putOff` says that a look waits for it.
		let outside = false;
		let putOff = false;
		// The focus is in a layer over the sheet, as a question of the product: the person has not left the field.
		let over = false;
		// The focus that leaves a field may be on its way to another one: it is looked at in the next frame.
		const leave = () => {
			cancelAnimationFrame(look);
			look = requestAnimationFrame(() => {
				putOff = outside;
				if (outside) return;
				const now = document.activeElement;
				if (now && panel.contains(now) && typed(now)) return;
				const layer = now?.closest('[aria-modal="true"],dialog,[role="dialog"],[role="alertdialog"]');
				over = !!layer && !panel.contains(layer) && !layer.contains(panel);
				// The sheet keeps its height; the next tap on the field is the first one again, as its keyboard went
				if (over) return void (tappedField = undefined);
				if (grewForTyping) size = 'half';
				forget();
			});
		};
		const enter = (event: FocusEvent) => {
			cancelAnimationFrame(look);
			const field = over ? typed(event.target) : undefined;
			over = false;
			if (field) requestAnimationFrame(() => !covered && field.scrollIntoView({ block: 'nearest' }));
		};
		const press = (event: PointerEvent) => (outside = !panel.contains(event.target as Node));
		const lifted = () => {
			outside = false;
			if (putOff) leave();
		};
		panel.addEventListener('focusin', enter);
		panel.addEventListener('focusout', leave);
		document.addEventListener('pointerdown', press, true);
		document.addEventListener('pointerup', lifted, true);
		document.addEventListener('pointercancel', lifted, true);
		return () => {
			cancelAnimationFrame(look);
			panel.removeEventListener('focusin', enter);
			panel.removeEventListener('focusout', leave);
			document.removeEventListener('pointerdown', press, true);
			document.removeEventListener('pointerup', lifted, true);
			document.removeEventListener('pointercancel', lifted, true);
			forget();
		};
	});

	/** A tap on a field of the content, or of the head of the product, gives it the focus with `focusStill`. */
	function taps(node: HTMLElement) {
		let pressed: { x: number; y: number } | undefined;
		const press = (event: TouchEvent) => {
			pressed = { x: event.touches[0].clientX, y: event.touches[0].clientY };
		};
		const slide = (event: TouchEvent) => {
			if (pressed && Math.hypot(event.touches[0].clientX - pressed.x, event.touches[0].clientY - pressed.y) > TAP_SLOP) pressed = undefined;
		};
		const release = (event: TouchEvent) => {
			const tapped = pressed;
			pressed = undefined;
			const field = tapped ? typed(event.target) : undefined;
			// A tap in the field being typed in is the browser's: it moves the cursor. A field that has the focus with no keyboard
			// (a section gives it to its first field) is tapped as any other: Safari would scroll the view to bring the keyboard.
			if (!field || (field === document.activeElement && (keyed || field === tappedField))) return;
			event.preventDefault();
			focusStill(node, field);
		};
		node.addEventListener('touchstart', press, { passive: true });
		node.addEventListener('touchmove', slide, { passive: true });
		node.addEventListener('touchend', release);
		return () => {
			node.removeEventListener('touchstart', press);
			node.removeEventListener('touchmove', slide);
			node.removeEventListener('touchend', release);
		};
	}

	// A finger on the content scrolls it, also up on a medium sheet: scrolling never grows a sheet, only its handle and its head
	// do. Only when the content is already at the top does pulling down take the gesture, and that has to cancel the scroll,
	// which a passive listener cannot do.
	function content(node: HTMLElement) {
		const stop = taps(node);
		let touch: { startY: number; startAt: number; dragging: boolean; delta: number } | undefined;
		const start = (event: TouchEvent) => {
			// With several fingers down, one that is on such a piece is enough: the gesture is that piece's
			if (section || [...event.touches].some((finger) => taken(finger.target, node))) return;
			sprung = false;
			touch = { startY: event.touches[0].clientY, startAt: performance.now(), dragging: false, delta: 0 };
		};
		const move = (event: TouchEvent) => {
			if (!touch) return;
			const delta = event.touches[0].clientY - touch.startY;
			if (!touch.dragging) {
				if (node.scrollTop <= 0 && delta > 0) touch.dragging = true;
				else if (delta !== 0) touch = undefined;
			}
			if (!touch?.dragging) return;
			event.preventDefault();
			touch.delta = delta;
			follow(delta);
		};
		const end = () => {
			if (!touch?.dragging) {
				touch = undefined;
				return;
			}
			const { delta, startAt } = touch;
			touch = undefined;
			drop(delta, performance.now() - startAt);
		};
		const cancelled = () => {
			if (touch?.dragging) letBack();
			touch = undefined;
		};
		node.addEventListener('touchstart', start, { passive: true });
		node.addEventListener('touchmove', move, { passive: false });
		node.addEventListener('touchend', end);
		node.addEventListener('touchcancel', cancelled);
		return () => {
			stop();
			node.removeEventListener('touchstart', start);
			node.removeEventListener('touchmove', move);
			node.removeEventListener('touchend', end);
			node.removeEventListener('touchcancel', cancelled);
		};
	}

	// The panes and the heads of the sections pull the sheet as its own do: the touch of `content` and the pointer of the body, or the
	// pointer of the head.
	const pulled = new Map<HTMLElement, () => void>();
	$effect(() => {
		if (section) return;
		const bodies = new Set(held.flatMap((one) => (one.pane ? [one.pane] : [])));
		const heads = new Set(held.flatMap((one) => (one.header ? [one.header] : [])));
		untrack(() => {
			for (const [node, release] of pulled) {
				if (bodies.has(node) || heads.has(node)) continue;
				release();
				pulled.delete(node);
			}
			for (const node of [...bodies, ...heads]) {
				if (pulled.has(node)) continue;
				const fromBody = bodies.has(node);
				const stop = fromBody ? content(node) : taps(node);
				const onpointerdown = (event: PointerEvent) => !(fromBody && event.pointerType === 'touch') && down(event, fromBody);
				node.addEventListener('pointerdown', onpointerdown);
				node.addEventListener('pointermove', move);
				node.addEventListener('pointerup', up);
				node.addEventListener('pointercancel', undone);
				if (!fromBody) node.addEventListener('dragstart', carried);
				pulled.set(node, () => {
					stop();
					node.removeEventListener('pointerdown', onpointerdown);
					node.removeEventListener('pointermove', move);
					node.removeEventListener('pointerup', up);
					node.removeEventListener('pointercancel', undone);
					node.removeEventListener('dragstart', carried);
				});
			}
		});
	});
	$effect(() => () => {
		for (const release of pulled.values()) release();
		pulled.clear();
	});

	// A mouse that presses the head over a selection, as after Ctrl+A, would carry that text and take the pointer from the sheet.
	// What is typed in a field of the head, and what the product made draggable, are still carried.
	function carried(event: DragEvent) {
		// What is carried of a selection is its text, not the element that has it
		const from = event.target instanceof Element ? event.target : (event.target as Node).parentElement;
		if (drag?.mouse && !typed(from) && !from?.closest('[draggable="true"]')) event.preventDefault();
	}

	function move(event: PointerEvent) {
		if (!drag) return;
		const delta = event.clientY - drag.startY;
		// Pulling the content up is scrolling it, at any height: it is left to the content.
		if (drag.fromBody && delta < 0) {
			drag = undefined;
			shift = undefined;
			return;
		}
		// From here the header keeps the pointer even if it leaves, until it is let go.
		if (!drag.captured && Math.abs(delta) > SLOP) {
			drag.captured = true;
			try {
				drag.target.setPointerCapture(drag.pointer);
			} catch {
				// The pointer is already gone.
			}
		}
		if (drag.captured) follow(delta);
	}

	function up(event: PointerEvent) {
		if (!drag) return;
		const { startY, startAt, captured } = drag;
		drag = undefined;
		if (captured) drop(event.clientY - startY, performance.now() - startAt);
	}

	/** The browser took the gesture, as for a row that slides sideways: the sheet goes back where it was. Where that event says it is decides nothing. */
	function undone() {
		if (drag?.captured) letBack();
		drag = undefined;
	}
	function letBack() {
		sprung = true;
		shift = undefined;
	}

	const aside = $derived(!section && sections.open > 0);
	// What holds a sheet of a phone to the screen: from its top with the keyboard, and from the bottom edge of what is seen.
	const anchor = $derived(still ? `top:${EXTENDED_TOP}px;bottom:auto;height:${rest - EXTENDED_TOP}px` : lift ? `bottom:${lift}px` : '');

	/** A sheet of a phone as the box of an expanded one moved with `transform`: `at` is how far down it sits. */
	function staged(pad: string, at: string, side: string, duration: string, curve: string) {
		return [
			anchor,
			lift ? `height:calc(100dvh - ${EXTENDED_TOP}px - ${lift}px)` : '',
			`--shift:${at}`,
			// The body leaves room for what the screen hides: the part of a medium sheet below the screen, and the keyboard.
			`--sheet-pad:${covered ? `calc(${pad} + ${covered}px)` : pad}`,
			`--move-time:${duration}`,
			`--move-curve:${curve}`,
			`transform:translate(${side},var(--shift))`,
			'transition:transform var(--move-time) var(--move-curve)'
		]
			.filter(Boolean)
			.join(';');
	}

	// Safari of an iPhone paints its bottom bar with what reaches the bottom edge of the screen. The box of a medium sheet moved
	// down with `transform` ends below the screen, and the bar takes the veil behind it. At rest, with nothing moving it, a
	// medium sheet is placed instead from where its top is to the bottom edge, with no transform: on the screen it looks the
	// same; with the keyboard it keeps that box, held from its top as an expanded one is. Anything that moves it (a hand,
	// growing, a section that steps aside, closing) first puts it back as the moved box where it rests, in the same frame,
	// and moves it from there.
	// The panel that has settled: a new panel (the sheet opened again) always starts as the moved box.
	let settledOn = $state<HTMLElement>();
	const settled = $derived(settledOn !== undefined && settledOn === sheetPanel);
	const restful = $derived(open && stage && !(section && handed) && level === 'half' && shift === undefined && !aside);
	const MEDIUM_PAD = 'var(--sheet-medium)';

	/** Whether an animation of the panel is moving it and will end: a transition of its transform or an entrance with `translate`. */
	function moves(animation: Animation) {
		if (animation.playState !== 'running') return false;
		if (animation.effect?.getComputedTiming().endTime === Infinity) return false;
		if ('transitionProperty' in animation) return ['transform', 'translate'].includes((animation as CSSTransition).transitionProperty);
		const frames = (animation.effect as KeyframeEffect | null)?.getKeyframes?.() ?? [];
		return frames.some((frame) => 'transform' in frame || 'translate' in frame);
	}

	$effect(() => {
		const panel = sheetPanel;
		if (!panel) {
			settledOn = undefined;
			return;
		}
		if (!restful) {
			if (!untrack(() => settled)) return;
			// Written here, not left to the layout, so what moves next starts from the moved box in this same frame.
			panel.style.cssText = staged(MEDIUM_PAD, MEDIUM_PAD, '0px', '0s', 'linear');
			void panel.offsetHeight;
			settledOn = undefined;
			return;
		}
		// It settles once what moves it has ended: the entrance, a slide back or the spring of a hand. Where that cannot be
		// known (no Web Animations), it stays the moved box.
		if (untrack(() => settled) || !panel.getAnimations) return;
		let alive = true;
		const wait = () => {
			if (!alive) return;
			const moving = panel.getAnimations().filter(moves);
			if (!moving.length) {
				settledOn = panel;
				return;
			}
			void Promise.all(moving.map((animation) => animation.finished.catch(() => undefined))).then(() => requestAnimationFrame(wait));
		};
		// Svelte starts an entrance a microtask after the panel is drawn: the first look is a frame later, when it runs.
		const first = requestAnimationFrame(wait);
		return () => {
			alive = false;
			cancelAnimationFrame(first);
		};
	});

	// A drag follows the finger with no transition; letting go, growing and stepping aside to a section
	// use the 400 slide of 05b Sheets.
	const layout = $derived.by(() => {
		const duration = shift !== undefined ? '0s' : 'var(--motion-slide)';
		const curve = `var(${sprung ? '--spring' : '--ease-out'})`;
		if (stage && settled) {
			return [
				`top:calc(${EXTENDED_TOP}px + ${MEDIUM_PAD})`,
				still ? `bottom:auto;height:calc(${rest - EXTENDED_TOP}px - ${MEDIUM_PAD})` : `bottom:${lift}px;height:auto`,
				`--sheet-pad:${covered}px`,
				'transform:none',
				'transition:none'
			].join(';');
		}
		if (stage) {
			const pad = level === 'full' ? '0px' : MEDIUM_PAD;
			return staged(pad, shift !== undefined ? `${shift}px` : pad, aside && shift === undefined ? '-100%' : '0px', duration, curve);
		}
		return [
			anchor,
			size === 'half' ? (lift ? `max-height:min(66.67%, calc(100% - ${lift}px))` : 'max-height:66.67%') : '',
			aside ? 'transform:translateX(-100%)' : '',
			`transition:transform ${duration} ${curve}`
		]
			.filter(Boolean)
			.join(';');
	});

	let height = 0;
	// The clip that is running, and the height of the old box it holds while a sheet gets shorter.
	let reveal: { animation: Animation; panel: HTMLElement; hold?: number; box: number } | undefined;

	// A change of height never animates the height (12 Motion): the box is the new one from the first frame and a clip shows the
	// size it had and moves to the size it has, from the bottom edge the sheet sits on. A sheet that gets shorter keeps its old box
	// until the clip ends. The box is held in the inline style, which the layout of the sheet owns: when that changes the hold is
	// put back over it, and when the clip ends the layout of that moment is read again, never a copy taken before.
	const declared = (name: string) => {
		const found = untrack(() => layout)
			.split(';')
			.map((one) => one.trim())
			.filter((one) => one.startsWith(`${name}:`));
		return found.length ? found[found.length - 1].slice(name.length + 1).trim() : '';
	};

	function hold() {
		if (reveal?.hold === undefined) return;
		reveal.panel.style.height = `${reveal.hold}px`;
		reveal.panel.style.maxHeight = 'none';
	}

	function settle() {
		if (!reveal) return;
		const { animation, panel } = reveal;
		reveal = undefined;
		panel.style.height = declared('height');
		panel.style.maxHeight = declared('max-height');
		animation.cancel();
	}

	/** How tall the part of the panel that shows is: the box the clip works on less what it hides now. */
	function visible(panel: HTMLElement, box: number) {
		const clip = getComputedStyle(panel).clipPath;
		const sides = clip.match(/^inset\(([^)]*?)(?: round|\))/)?.[1].trim().split(/\s+/).map(parseFloat);
		if (!sides) return box;
		const [top, right = top, bottom = top] = sides;
		return box - top - bottom;
	}

	$effect(() => {
		void size;
		const panel = bounds?.closest<HTMLElement>('[role="dialog"]');
		// A sheet of a phone is as tall at medium as expanded: only where it sits changes, and nothing is clipped. Its box at
		// rest (`settled`) is shorter only because it stops at the bottom edge.
		if (!panel || stage) {
			settle();
			height = 0;
			return;
		}
		// A clip that is running is left from where it shows, not from where the layout was when it started.
		const shown = reveal ? visible(panel, reveal.box) : undefined;
		settle();
		const before = shown ?? height;
		height = panel.getBoundingClientRect().height;
		const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
		const duration = milliseconds(token(panel, '--motion-slide'));
		if (!before || Math.abs(before - height) < 0.5 || !duration || calm || !panel.animate) return;
		const radius = getComputedStyle(panel).borderRadius;
		const delta = Math.abs(height - before);
		const clip = (top: number) => `inset(${top}px 0px 0px 0px round ${radius})`;
		const hidden = clip(delta);
		const whole = clip(0);
		const growing = height > before;
		const animation = panel.animate(
			{ clipPath: growing ? [hidden, whole] : [whole, hidden] },
			{ duration, easing: token(panel, '--ease-out'), fill: 'forwards' }
		);
		reveal = { animation, panel, hold: growing ? undefined : before, box: growing ? height : before };
		hold();
		animation.onfinish = settle;
	});

	// The layout of the sheet is rewritten as a whole when the keyboard opens or a section steps aside: a hold goes back over it.
	$effect(() => {
		if (handed) return;
		void layout;
		hold();
	});

	$effect(() => settle);

	// Named by the sheet, which is what a screen reader has just said
	const plain = $derived({
		class: ['body', header && 't-sheet-body'],
		role: header && reading.scrolls ? 'group' : undefined,
		'aria-label': header && reading.scrolls ? name : undefined,
		tabindex: header && reading.scrolls ? 0 : undefined,
		'data-scrolls': header && reading.scrolls ? '' : undefined
	});

	/** Holds the pane of a section that goes away where it is, so the sheet plays what leaves on it before it is taken out. */
	function keep(node: Element) {
		return { duration: node.animate ? milliseconds(token(node, '--motion-fast')) : 0 };
	}
</script>

{#snippet body()}
	<!-- With the head of the product the content is a plain block, and a stop of Tab when nothing in it is one -->
	<!-- svelte-ignore a11y_no_static_element_interactions, a11y_no_noninteractive_tabindex -->
	<div
		{...plain}
		style={seen ? 'display:none' : undefined}
		bind:this={bounds}
		{@attach content}
		{@attach header && reading.attach}
		onpointerdown={(event) => event.pointerType !== 'touch' && down(event, true)}
		onpointermove={move}
		onpointerup={up}
		onpointercancel={undone}
	>
		{@render children()}
	</div>
{/snippet}

{#if section && handed && open}
	<div {...plain} style="display:none" {@attach teleport} {@attach header && reading.attach} out:keep|global>{@render children()}</div>
	{#if header}<div class="t-sheet-header" style="display:none" {@attach teleportHeader} out:keep|global>{@render header()}</div>{/if}
	{#if footer}<div class="t-sheet-foot" style="display:none" {@attach teleportFoot} out:keep|global>{@render footer()}</div>{/if}
{:else if drawn}
<Layer
	bind:open
	class={['t-sheet', stage && 't-sheet--stage', stands === 'full' && 't-sheet--full', internalDetail && 't-sheet--detail'].filter(Boolean).join(' ')}
	label={head.label}
	motion="sheet"
	style={layout}
	veilStyle={lift ? `bottom:${lift}px` : undefined}
	floor={stage && !settled && shift === undefined}
	from={section ? 'right' : undefined}
	beforeclose={(by) => {
		// With a section on top, Escape does what the arrow does and goes back one step; the veil closes the whole sheet, as a pull
		// down does: it waits while something is saved.
		if (top) {
			if (by === 'veil') hide(by);
			else dismiss(by);
			return false;
		}
		return !busy && may(by);
	}}
	onclose={() => onclose?.()}
>
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<span class="grab" style="touch-action:none" onpointerdown={down} onpointermove={move} onpointerup={up} onpointercancel={undone}></span>
	{#if header}
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div class="t-sheet-header" style={seen ? 'display:none' : undefined} bind:this={headerZone} {@attach taps} ondragstart={carried} onpointerdown={down} onpointermove={move} onpointerup={up} onpointercancel={undone}>{@render header()}</div>
	{/if}
	{#if !head.free}
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div class="t-sheet-head" style="touch-action:none" bind:this={bar} ondragstart={carried} onpointerdown={down} onpointermove={move} onpointerup={up} onpointercancel={undone}>
		<button type="button" class="t-iconbtn" aria-label={top || section ? (top ?? head).backLabel : closeLabel} aria-disabled={head.busy ? 'true' : undefined} onclick={() => dismiss('close')}>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true" bind:this={icon}><path d={shape(turned)} /></svg>
		</button>
		<div bind:this={titles}>
			<h4>{head.title}</h4>
			{#if internalHeadStatus && !seen}
				<span class="t-sheet-sub">{@render internalHeadStatus()}</span>
			{/if}
		</div>
		{#if internalHeadEnd && !seen}{@render internalHeadEnd()}{:else}<span></span>{/if}
	</div>
	{/if}
	{@render body()}
	{#if footer}<div class="t-sheet-foot" style={seen ? 'display:none' : undefined} bind:this={footZone}>{@render footer()}</div>{/if}
</Layer>
{/if}
