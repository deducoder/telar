<script module lang="ts">
	/** The ones that a page already runs: any other was drawn by the server. */
	const mine = new WeakSet<Element>();
</script>

<script lang="ts">
	import { flushSync, untrack } from 'svelte';
	import type { HTMLSelectAttributes } from 'svelte/elements';
	import '../shared/hold.js';
	import { answers } from '../shared/answers.svelte';
	import { onForm } from '../shared/form';
	import { milliseconds, token } from '../shared/motion';
	import { opensOwn } from '../shared/over-layer';
	import { keepPageInSight, listIsOpen } from '../shared/own-list';
	import FieldFrame, { type Answer } from '../FieldFrame/FieldFrame.svelte';

	interface Option {
		value: string;
		label: string;
		/** A second line in the list of Telar: what it does or, while it is `disabled`, why it cannot be chosen. */
		detail?: string;
		/** The drawing of an icon at its start. */
		icon?: string;
		disabled?: boolean;
		/** The name of its group: the options that follow each other with the same one go under it. */
		group?: string;
	}

	interface Props extends Omit<HTMLSelectAttributes, 'value' | 'multiple' | 'size' | 'class' | 'onchange' | 'children'> {
		options: Option[];
		/** The `value` of the option chosen; `null` while nothing is. It can start as `undefined`. */
		value?: string | null;
		/** Its name, over the field. The loose form does not show it: a screen reader hears it, and what is next to it says it. */
		label: string;
		/** The loose form: only its value and its arrow, for a row, a bar or a header. */
		compact?: boolean;
		/** Where the list of the loose form lines up with it. Without it, at its start; in a row (`ListItem` or `t-line`), at its end. A field is as wide as its list. */
		align?: 'start' | 'center' | 'end';
		/** What it says while nothing is chosen. */
		placeholder?: string;
		/** What it says while it has no options, when it is off. */
		emptyLabel?: string;
		/** The drawing of an icon at the start, while the option chosen brings none. */
		icon?: string;
		/** 32 on a computer with a mouse, for a tool bar or the filters of a table. On a screen that is touched it stays as any field. */
		small?: boolean;
		help?: string;
		/** That it can be left empty, in the words of the product: `opcional`. */
		optional?: string;
		/** What is wrong, in the words of the product. It shows after leaving the field or when its form is sent. */
		error?: string;
		/** What it is doing while the product checks what was chosen. */
		checking?: string;
		/** What the product found when it checked. It goes when another option is chosen. */
		success?: string;
		/** The product sets it when the form is sent, so the error shows even if nobody touched the field. */
		submitted?: boolean;
		onchange?: (value: string | null) => void;
	}

	let { options, value = $bindable(), label, compact, align, placeholder = 'Elige una', emptyLabel = 'No hay opciones', icon, small = false, help, optional, error, checking, success, submitted = false, onchange, ...rest }: Props = $props();

	const DOWN = 'M480-344 240-584l56-56 184 184 184-184 56 56-240 240Z';
	const uid = $props.id();
	const id = $derived(rest.id ?? uid);

	let control = $state<HTMLSelectElement>();
	/** What a person chose in what the server drew, before the page ran: it is read before Svelte puts the value it came with. */
	let early = untrack(() => {
		const drawn = globalThis.document?.getElementById(id);
		if (!drawn || mine.has(drawn) || !(drawn instanceof HTMLSelectElement)) return;
		const one = drawn.selectedOptions[0];
		return one && !one.defaultSelected && !one.disabled ? one.value : undefined;
	});
	/** A finger or a mouse was the last to use it: Safari puts the ring of the keyboard on it all the same when its list closes. */
	let pressed = $state(false);
	// Any key of the page ends it, also the Tab that brings the focus here after a finger that only passed over it
	$effect(() => {
		if (!pressed) return;
		const typing = () => (pressed = false);
		document.addEventListener('keydown', typing, true);
		return () => document.removeEventListener('keydown', typing, true);
	});
	let frame = $state<ReturnType<typeof FieldFrame>>();
	const chosen = $derived(options.find((one) => one.value === value));

	/** The loose form has no room for words: its edge is marked, and they are only heard. */
	const failed = $derived(compact ? error : undefined);
	const says = $derived(chosen?.label ?? (options.length ? placeholder : emptyLabel));
	const sign = $derived(chosen?.icon ?? icon);

	/** A test of a product runs where nothing is drawn, without `ResizeObserver`, and says that it can. */
	const able = !!globalThis.ResizeObserver && !!globalThis.CSS?.supports?.('appearance', 'base-select');
	/** What the server draws, and what is there until the page runs, is the list of the browser, with the text of each option. */
	let live = $state(false);
	$effect(() => {
		live = true;
	});
	/** The list is the one of Telar wherever the browser can draw it, whatever its options say. */
	const own = $derived(live && able);

	const groups = $derived.by(() => {
		const all: { name?: string; options: Option[] }[] = [];
		for (const one of options) {
			if (!all.length || all.at(-1)!.name !== one.group) all.push({ name: one.group, options: [] });
			all.at(-1)!.options.push(one);
		}
		return all;
	});

	/** The tallest a list is, and what it has around its rows: 8 inside and 1 of line at each side. */
	const MOST = 320;
	const AROUND = 9;
	/** From the top of a row to the middle of its name, with a second line or without it. */
	const NAME = 21;
	/** From the edge of the list to its first row. */
	const LEAD = 8;
	/**
	 * Ends a list with more than fits in the middle of the name of a row, never between two, under a whole name nor in the name of a group. It
	 * starts in a whole row, or in the name of its group: the first one from which the option chosen is in sight. Its rows have a size only
	 * while it is open.
	 */
	function cut() {
		const rows = [...control!.options].filter((one) => one.offsetHeight);
		if (!rows.length) return;
		const box = control!.getBoundingClientRect();
		opened = box.top;
		const room = Math.max(box.top, document.documentElement.clientHeight - box.bottom) - 16;
		const most = Math.min(MOST, room);
		const at = rows.map((one) => {
			const { top, bottom } = one.getBoundingClientRect();
			const name = one.previousElementSibling?.matches('legend') ? one.previousElementSibling : undefined;
			// A group that follows another starts after its line, as far from its name as the first one
			const start = name ? name.getBoundingClientRect().top + parseFloat(getComputedStyle(name).borderTopWidth) + parseFloat(getComputedStyle(name).paddingTop) - LEAD : top;
			return { start, top, middle: top + NAME, bottom };
		});
		/** How tall it is when it starts in a row. */
		const from = (first: number) => {
			const { start } = at[first];
			const end = at.at(-1)!.bottom - start + 2 * AROUND;
			return end <= most ? end : (at.findLast((one, place) => place >= first && one.middle - start + AROUND + 1 <= most) ?? at[first]).middle - start + AROUND + 1;
		};
		const now = Math.max(0, rows.findIndex((one) => one.selected));
		const first = Math.max(0, at.findIndex(({ start }, place) => place === now || at[now].bottom - start + AROUND <= from(place)));
		control!.style.setProperty('--t-select-tall', `${from(first)}px`);
		// The browser took the chosen one to its place in a list of another height. Only the list moves, never the page
		const { scrollX: left, scrollY: top } = window;
		const row = rows[first];
		const { scrollPaddingTop } = getComputedStyle(control!, '::picker(select)');
		row.style.scrollMarginTop = `${LEAD + at[first].top - at[first].start - (parseFloat(scrollPaddingTop) || 0)}px`;
		row.scrollIntoView({ block: 'start', behavior: 'instant', container: 'nearest' } as ScrollIntoViewOptions);
		row.style.scrollMarginTop = '';
		if (window.scrollY !== top || window.scrollX !== left) window.scrollTo({ left, top, behavior: 'instant' });
		// It comes from the side of its field and goes back to it
		const side = row.getBoundingClientRect().top < control!.getBoundingClientRect().top ? '8px' : '-8px';
		if (side === (control!.style.getPropertyValue('--t-select-from') || '-8px')) return;
		control!.style.setProperty('--t-select-from', side);
		control!.dataset.turn = '';
		void getComputedStyle(control!, '::picker(select)').translate;
		delete control!.dataset.turn;
	}
	$effect(() => {
		if (!own || !control) return;
		void options;
		// From nothing to something, the list has opened
		const watch = new ResizeObserver(cut);
		for (const one of control.options) if (!one.hidden) {
			watch.observe(one);
			break;
		}
		return () => watch.disconnect();
	});
	/** Where its field was when its list opened. */
	let opened = 0;
	/** The browser closes a list only for a person, or when another thing of its kind opens: one that is never seen does it, and the value stays. */
	function fold() {
		const other = Object.assign(document.createElement('div'), { popover: 'auto' });
		whole!.append(other);
		other.showPopover();
		other.remove();
		control!.focus({ preventScroll: true });
	}
	// The browser places the list, and on an iPhone it comes late after a field that a scroll takes away. What scrolls with its field still, as the list or another box, does not close it
	$effect(() => {
		if (!own) return;
		const scrolled = () => {
			if (control && listIsOpen(control) && Math.abs(control.getBoundingClientRect().top - opened) > 4) fold();
		};
		document.addEventListener('scroll', scrolled, { capture: true, passive: true });
		return () => document.removeEventListener('scroll', scrolled, { capture: true });
	});
	// While it is open it goes before the layer it is in, and the browser closes it
	$effect(() => {
		if (own && control) return opensOwn(control);
	});
	$effect(() => {
		if (own && control) keepPageInSight(control);
	});

	/**
	 * What the closed control does when it says something else: what it said leaves, what it says arrives, and the compact one goes from
	 * its width to the other. The texts are drawn apart, held to the edge that stays still: the width never cuts them, and it is the same
	 * when the system draws the `select`. Its value has already changed, and it is all that a screen reader hears.
	 */
	let whole: HTMLElement | undefined;
	/** What it was when the change started: its width, where its text begins, its icon and how much of it was seen. */
	let was: { wide: number; at: number; sign: SVGElement | null; seen: number } | undefined;
	/** What it said before. */
	let said = '';
	/** The width before a choice: the browser draws the new value, with its width, before it says so. */
	let wide = 0;
	/** A person chose what it says now. */
	let picked = false;
	let parts: (HTMLElement | SVGElement)[] = [];
	let moves: Animation[] = [];
	const drawing = () => whole!.querySelector<SVGElement>('.t-select-sign:not([data-was])');
	const inset = (side: 'Left' | 'Right') => parseFloat(getComputedStyle(control!)[`padding${side}`]) + control!.clientLeft;
	function draw(text: string, width: number) {
		const { font, color, height } = getComputedStyle(control!);
		const node = Object.assign(document.createElement('span'), { className: 't-select-says', textContent: text, ariaHidden: 'true' });
		Object.assign(node.style, { font, color, lineHeight: height, left: `${inset('Left')}px`, right: `${inset('Right')}px`, maxWidth: `${width - inset('Left') - inset('Right')}px` });
		return node;
	}
	function settle() {
		for (const one of moves) one.cancel();
		for (const one of parts) one.remove();
		[moves, parts] = [[], []];
	}
	$effect.pre(() => {
		void [says, sign];
		if (!whole?.animate || matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)').matches) return;
		// Changed again on the way, everything goes on from where it is
		for (const one of parts) Object.assign(one.style, (({ opacity, translate, transform }) => ({ opacity, translate, transform }))(getComputedStyle(one)));
		const real = drawing();
		if (!picked || moves.length) wide = whole.getBoundingClientRect().width;
		was = { wide, at: inset('Left'), sign: real?.cloneNode(true) as SVGElement, seen: real ? +getComputedStyle(real).opacity : 1 };
		if (!parts.length) parts = [draw(said, wide)];
	});
	$effect(() => {
		void [says, sign];
		said = says;
		picked = false;
		if (!was || !whole) return void (wide ||= whole?.getBoundingClientRect().width ?? 0);
		const { wide: old, at, sign: before, seen } = was;
		const leaving = parts;
		was = undefined;
		parts = [];
		settle();
		// Back to its old width first: without it, WebKit still gives the old one as the new
		whole.style.width = `${old}px`;
		const box = whole.getBoundingClientRect();
		whole.style.width = '';
		const now = whole.getBoundingClientRect();
		wide = now.width;
		const real = drawing();
		const other = before?.innerHTML !== real?.innerHTML;
		const wider = Math.round(now.width - box.width);
		const end = Math.abs(now.right - box.right) < Math.abs(now.left - box.left);
		const [stagger, fast, base] = ['--motion-stagger', '--motion-fast', '--motion-base'].map((name) => milliseconds(token(whole!, name)));
		// While the list closes, the edge or the middle it hangs from waits for it. Its rows, 9 inside it, say which one it is
		const row = [...control!.options].find((one) => one.offsetHeight)?.getBoundingClientRect();
		const near = (a: number, b: number) => Math.abs(a - b) < 2;
		const left = near(now.left, box.left);
		const right = near(now.right, box.right);
		const still = !row || (left && right) || (left && near(row.left - 9, box.left)) || (right && near(row.right + 9, box.right));
		const wait = wider && !still && own && +getComputedStyle(control!, '::picker(select)').opacity ? fast : 0;
		const starts = wait || (wider > 0 ? 0 : stagger);
		const arrives = wider > 0 ? starts + stagger : starts;
		const timed = (duration: number, delay = 0, ease = '--ease-out') => ({ duration, delay, easing: token(whole!, ease), fill: 'both' as const });

		if (before && other) {
			before.dataset.was = '';
			before.style.opacity = `${seen}`;
			leaving.push(before);
		}
		const next = draw(says, wide);
		parts = [...leaving, next];
		whole.append(...parts);
		for (const one of parts) if (one instanceof HTMLElement) one.style[end ? 'left' : 'right'] = 'auto';
		const leaves = timed(stagger, wait && wait - stagger, '--ease-in');
		for (const one of leaving) moves.push(one instanceof SVGElement ? one.animate([{}, { opacity: 0, transform: 'scale(.6)' }], leaves) : one.animate([{}, { opacity: 0 }], leaves));
		moves.push(next.animate([{ opacity: 0, translate: `${end ? 0 : 8 * Math.sign(at - inset('Left'))}px` }, { opacity: 1, translate: '0px' }], timed(fast, arrives)));
		if (real && (other || seen < 1)) moves.push(real.animate([{ opacity: other ? 0 : seen, transform: other ? 'scale(.6)' : 'none' }, { opacity: 1, transform: 'none' }], timed(fast, arrives)));
		if (compact) moves.push(whole.animate([{ width: `${box.width}px` }, { width: `${now.width}px` }], timed(base, starts)));
		moves.push(control!.animate([{ color: 'transparent' }, { color: 'transparent' }], timed(Math.max(arrives + fast, wider ? starts + base : 0))));
		Promise.all(moves.map((one) => one.finished)).then(settle, () => {});
	});

	/** Before the options goes what it says while nothing is chosen. With `optional` it is one more choice. */
	const blank = $derived(!!optional || !chosen);
	/** The value of the option in a place of the list. By its place and not by its text: an option can have an empty one, which is not nothing. */
	const at = (place: number) => options[place - (blank ? 1 : 0)]?.value ?? null;

	/** An option that is turned off once it is chosen stays, and travels in its form, until another one takes its place. */
	const off = (one: Option) => one.disabled && one !== chosen;
	/** The list of the browser has only text: an option that is off says why next to its name. */
	const text = (one: Option) => (off(one) && one.detail ? `${one.label} · ${one.detail}` : one.label);

	const answer = answers({
		get input() {
			return control;
		},
		get control() {
			return control;
		},
		get empty() {
			return !chosen;
		},
		get submitted() {
			return submitted;
		},
		get error() {
			return error;
		},
		get inPlace() {
			return !compact;
		},
		problem: undefined
	});

	/** The browser shows what is chosen. What it says while nothing is comes and goes, and it would choose another option in its place. */
	function show() {
		if (control) control.selectedIndex = chosen ? options.indexOf(chosen) + (blank ? 1 : 0) : 0;
	}
	$effect(() => {
		void options;
		show();
	});

	/** The last value this piece gave: any other one was put by the product. */
	let given = untrack(() => value);
	$effect.pre(() => {
		if (value === given) return;
		given = value;
		// When the product empties it, as after saving, nobody has touched it yet
		if (value == null) answer.fresh();
	});

	$effect(() => {
		if (control) mine.add(control);
		if (early === undefined) return;
		untrack(() => {
			const next = options.some((one) => one.value === early) ? early! : null;
			// Only what says that it is empty empties it: an option that is no longer there does not
			const empties = early === '' && !!optional;
			early = undefined;
			if (next === (value ?? null) || (next === null && !empties)) return;
			// Out of the effect, for the product to hear it as any other choice
			queueMicrotask(() => control && choose(next));
		});
	});

	// Svelte puts the option again by its text when the options change, and with an empty one it would take what says that nothing is chosen
	$effect(() => {
		if (!control) return;
		const watch = new MutationObserver(show);
		watch.observe(control, { childList: true, subtree: true, attributes: true, attributeFilter: ['value'] });
		return () => watch.disconnect();
	});

	/** What it came with: its form goes back to it when it is reset. */
	const initial = untrack(() => value);
	$effect(() =>
		onForm(control, {
			sent() {},
			reset() {
				value = initial;
				flushSync();
				// The browser has already put its own, which can be of another option while the value is the same
				show();
			}
		})
	);

	function choose(next: string | null) {
		const before = value ?? null;
		picked = true;
		value = given = next;
		frame?.typed();
		onchange?.(value);
		// Refused, it is as it was: what it says stays
		if ((value ?? null) === before) given = value;
		// The product can put back what there was: nothing changes for the piece, and the browser would keep what was chosen
		flushSync();
		picked = false;
		show();
	}
</script>

{#snippet ico(d: string, name?: string)}<svg class={['t-ico', name]} viewBox="0 -960 960 960" aria-hidden="true"><path {d} /></svg>{/snippet}

{#snippet each(all: Option[])}
	{#each all as one (one.value)}
		<option value={one.value} disabled={off(one)}>{#if own}{#if one.icon}{@render ico(one.icon)}{/if}<span>{one.label}{#if one.detail}{' '}<small>{one.detail}</small>{/if}</span>{:else}{text(one)}{/if}</option>
	{/each}
{/snippet}

{#snippet piece(now?: Answer, describedby?: string)}
	<div class={['t-select', compact && 't-select--compact', compact && align && `t-select--${align}`, !chosen && 'is-empty', sign && 'has-icon', small && 't-field--small']} bind:this={whole}>
		<select
			{...rest}
			{id}
			class={compact ? failed && 'is-error' : ['t-input', now === 'error' && 'is-error', now === 'success' && 'is-ok']}
			aria-label={compact ? label : rest['aria-label']}
			aria-invalid={now === 'error' || failed ? 'true' : rest['aria-invalid']}
			aria-describedby={[describedby, failed && `${uid}-error`, rest['aria-describedby']].filter(Boolean).join(' ') || undefined}
			bind:this={control}
			disabled={rest.disabled || !options.length}
			required={rest.required && chosen?.value !== ''}
			value={chosen?.value ?? ''}
			onchange={(event) => choose(at(event.currentTarget.selectedIndex))}
			data-pressed={pressed ? '' : undefined}
			onpointerdown={(event) => {
				pressed = true;
				rest.onpointerdown?.(event);
			}}
			onfocusin={(event) => {
				if (!picked && !moves.length) wide = whole!.getBoundingClientRect().width;
				rest.onfocusin?.(event);
			}}
			onfocusout={(event) => {
				// Its options take the focus while its list is open: only going out of it is leaving it
				if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
					pressed = false;
					answer.left();
				}
				rest.onfocusout?.(event);
			}}
			oninvalid={(event) => {
				answer.refuse(event);
				rest.oninvalid?.(event);
			}}
		>
			{#if own}<button type="button"><span>{says}</span></button>{/if}
			<!-- With `optional` it is one more choice, which leaves it empty again -->
			{#if blank}<option value="" disabled={!optional} hidden={!optional}>{options.length ? placeholder : emptyLabel}</option>{/if}
			{#each groups as group, at (at)}
				{#if group.name}<optgroup label={group.name}>{#if own}<legend>{group.name}</legend>{/if}{@render each(group.options)}</optgroup>{:else}{@render each(group.options)}{/if}
			{/each}
		</select>
		{#if sign}{@render ico(sign, 't-select-sign')}{/if}
		{#if failed}<span class="t-vh" id="{uid}-error">{failed}</span>{/if}
		{@render ico(DOWN, 't-select-down')}
	</div>
{/snippet}

{#if compact}{@render piece()}{:else}
	<FieldFrame bind:this={frame} {label} for={id} {help} {optional} error={answer.wrong} {checking} {success}>
		{#snippet children({ answer: now, describedby })}{@render piece(now, describedby)}{/snippet}
	</FieldFrame>
{/if}
