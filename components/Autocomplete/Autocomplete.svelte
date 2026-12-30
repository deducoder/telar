<script lang="ts">
	import { flushSync, untrack } from 'svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';
	import '../shared/hold.js';
	import { anchored } from '../shared/anchored.svelte';
	import { answers } from '../shared/answers.svelte';
	import { onForm, onTry } from '../shared/form';
	import { milliseconds, token } from '../shared/motion';
	import { fold, mark } from '../shared/search';
	import FieldFrame from '../FieldFrame/FieldFrame.svelte';

	interface Option {
		value: string;
		label: string;
	}

	interface Props extends Omit<HTMLInputAttributes, 'value' | 'type' | 'class' | 'list'> {
		/** What can be chosen. With `onsearch`, what the product found. */
		options: Option[];
		/** The `value` of the option chosen; `null` with none. */
		value?: string | null;
		/** The name of the field, and of its list. */
		label: string;
		/** What the list says when no option has what was typed, in the words of the product. */
		emptyLabel: (text: string) => string;
		/** How many options there are, in the words of the product, for a screen reader: `4 ciudades`. */
		countLabel: (count: number) => string;
		/** The name of the button that leaves the field empty. */
		clearLabel: string;
		/** Hears what is typed, for options that come from a server: the list then shows the `options` it is given, as they are. */
		onsearch?: (text: string) => void;
		/** What the list says while the product looks and there is nothing to show yet: `Buscando ciudades…`. */
		searching?: string;
		/** The name of what is chosen, when it is not among the `options`. */
		valueLabel?: string;
		/** 32 on a computer with a mouse, for a tool bar or the filters of a table. On a screen that is touched it stays as any field. */
		small?: boolean;
		help?: string;
		/** That it can be left empty, in the words of the product: `opcional`. */
		optional?: string;
		/** What is wrong, in the words of the product. It shows after leaving the field or when its form is sent. */
		error?: string;
		/** What it is doing while the product checks what was chosen. */
		checking?: string;
		/** What the product found when it checked, only when the person could not know. It goes when the field is typed in again. */
		success?: string;
		/** The product sets it when the form is sent, so the error shows even if nobody touched the field. */
		submitted?: boolean;
	}

	let { options, value = $bindable(), label, emptyLabel, countLabel, clearLabel, onsearch, searching, valueLabel, small = false, help, optional, error, checking, success, submitted = false, ...rest }: Props = $props();

	const SEARCH =
		'M784-120 532-372q-30 24-69 38t-83 14q-109 0-184.5-75.5T120-580q0-109 75.5-184.5T380-840q109 0 184.5 75.5T640-580q0 44-14 83t-38 69l252 252-56 56ZM380-400q75 0 127.5-52.5T560-580q0-75-52.5-127.5T380-760q-75 0-127.5 52.5T200-580q0 75 52.5 127.5T380-400Z';
	const CLOSE = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';

	const uid = $props.id();
	const id = $derived(rest.id ?? uid);

	let wrap = $state<HTMLElement>();
	let input = $state<HTMLInputElement>();
	let panel = $state<HTMLElement>();
	let list = $state<HTMLElement>();
	let frame = $state<ReturnType<typeof FieldFrame>>();
	/** The component runs. What the server draws works without it, with the `select` of the browser. */
	let live = $state(false);
	$effect(() => void (live = true));

	/** What is chosen, as it was last seen among the options: a search leaves it out of them. */
	let kept = $state.raw<Option>();
	$effect.pre(() => {
		const now = options.find((one) => one.value === value);
		if (now) kept = now;
	});
	const name = $derived(options.find((one) => one.value === value)?.label ?? (kept?.value === value ? kept?.label : undefined) ?? (value == null ? undefined : valueLabel) ?? '');

	/** What is being typed, which is not a choice yet. */
	let written = $state<string>();
	const query = $derived(written?.trim() ?? '');

	/** What the list shows. */
	const matching = $derived(onsearch ? options : options.filter((one) => fold(one.label).includes(fold(query))));
	/** A list that leaves goes as it was: what is chosen or taken back does not change it on its way. */
	let gone = $state.raw<{ found: Option[]; query: string }>();
	const found = $derived(gone ? gone.found : matching);
	const sought = $derived(gone ? gone.query : query);
	/** What it says in the place of the options. A product that is still looking has not said that there are none. */
	const says = $derived(found.length ? undefined : (searching ?? emptyLabel(sought)));
	/** With nothing to choose and nothing typed there is nothing to show. */
	const something = $derived(found.length > 0 || !!sought || !!searching);

	/** The option Enter would choose: the one the arrows or a mouse went to or, until then, the first one that has what was typed. */
	let pointed = $state<string>();
	const active = $derived.by(() => {
		const at = found.findIndex((one) => one.value === pointed);
		if (at >= 0) return at;
		// While the product looks, what the list has is of another text: Enter would choose what nobody asked for
		if (sought) return found.length && !searching ? 0 : -1;
		return found.findIndex((one) => one.value === value && written === undefined);
	});

	let open = $state(false);
	/** The list is in the page only from when it opens to when it has gone. */
	let drawn = $state(false);
	/** It is as wide as its field, also over the box that holds it. */
	let width = $state(0);
	const measure = () => (width = wrap?.offsetWidth ?? 0);
	const place = anchored({
		start: true,
		over: true,
		get wrap() {
			return wrap;
		},
		get trigger() {
			return input;
		},
		get panel() {
			return panel;
		},
		fit,
		get open() {
			return open;
		},
		set open(next) {
			if (!next && open) gone = { found: matching, query };
			open = next;
		}
	});

	const ROW = 44;
	const ROWS = 5;
	/** What a menu has around its rows. */
	const AROUND = 18;
	/** An open list with these rows stays on its side, also when more would fit at the other one. */
	const ENOUGH = 3;
	/**
	 * Says whether the list goes over its field, and leaves it the rows that fit there: always whole ones, and as many as five.
	 * It counts on all it could show and not on what it shows now, so it does not change sides while a person types.
	 */
	function fit(above: number, below: number, up?: boolean): boolean {
		const most = onsearch ? ROWS : Math.min(ROWS, Math.max(options.length, 1));
		const rows = (room: number) => Math.max(1, Math.min(most, Math.floor((room - AROUND) / ROW)));
		const [here, there] = up ? [above, below] : [below, above];
		const enough = up === undefined ? most : Math.min(most, ENOUGH);
		const other = rows(here) < enough && there > here;
		const tallest = `${rows(other ? there : here) * ROW}px`;
		if (list && list.style.maxHeight !== tallest) {
			list.style.maxHeight = tallest;
			// It is not its options that changed: it takes this size at once
			if (!moving) tall = panel?.offsetHeight ?? 0;
		}
		return other ? !up : !!up;
	}

	function show() {
		if (open || rest.readonly || !input || input.matches(':disabled')) return;
		ask(query);
		gone = undefined;
		pointed = undefined;
		if (!something) return;
		drawn = true;
		still();
		measure();
		flushSync();
		place.toggle();
		tall = panel?.offsetHeight ?? 0;
		// What is typed now takes the place of what is chosen, which is looked for in the whole list
		if (written !== undefined) return;
		input.select();
		reveal(true);
	}

	/** Where the mouse was: a list that moves under a still one marks nothing. */
	let mouse: { x: number; y: number } | undefined;
	function over({ pointerType, clientX: x, clientY: y }: PointerEvent, option: Option) {
		if (pointerType !== 'mouse') return;
		if (mouse && (mouse.x !== x || mouse.y !== y)) pointed = option.value;
		mouse = { x, y };
	}

	/** Brings the active option into the list, which moves alone: the page stays where it is. */
	function reveal(centered = false) {
		const row = list?.children[active] as HTMLElement | undefined;
		if (!list) return;
		if (!row) return void (list.scrollTop = 0);
		const [top, tall] = [row.offsetTop, row.offsetHeight];
		if (centered) list.scrollTop = top - tall * 2;
		else if (top < list.scrollTop) list.scrollTop = top;
		else if (top + tall > list.scrollTop + list.clientHeight) list.scrollTop = top + tall - list.clientHeight;
	}

	// Once it has gone it leaves the page
	$effect(() => {
		if (place.shown || !drawn || open) return;
		const going = panel?.parentElement?.getAnimations?.() ?? [];
		void Promise.allSettled(going.map((one) => one.finished)).then(() => {
			if (!open) drawn = false;
		});
	});

	// What can no longer change has nothing to choose, and a list with nothing in it is not shown
	$effect(() => {
		if (open && (rest.disabled || rest.readonly || !something)) place.close(false);
	});

	/** The last value this field gave: any other one was put by the product. */
	let given = untrack(() => value);
	function take(option: Option | undefined) {
		if (option) kept = option;
		if ((option?.value ?? null) !== (value ?? null)) frame?.typed();
		value = given = option?.value ?? null;
	}
	$effect.pre(() => {
		if (value === given) return;
		given = value;
		written = undefined;
		// When the product empties the field, as after saving, nobody has touched it yet
		if (value == null) answer.fresh();
	});

	function choose(option: Option) {
		place.close(false);
		take(option);
		written = undefined;
	}

	/** What was typed is over: it chooses an option only when it is the whole name of one. Anything else goes back to what was chosen, and nothing at all leaves the field with none. */
	function settle() {
		if (written === undefined) return;
		const text = fold(written);
		const same = options.filter((one) => fold(one.label) === text);
		if (!text) take(undefined);
		else if (same.length === 1) take(same[0]);
		written = undefined;
	}

	/** Nothing is chosen, and the whole list is there to choose from. */
	function clear() {
		written = undefined;
		pointed = undefined;
		take(undefined);
		answer.fresh();
		input?.focus();
		ask('');
		show();
	}

	/** Pressing the button does not take the focus from what is typed, also in Safari, where a button takes none and the field would lose it. */
	const stay = (event: MouseEvent) => event.preventDefault();

	/** What the product was last asked for: it starts with what it gives for nothing typed. */
	let asked = '';
	function ask(text: string) {
		if (!onsearch || text === asked) return;
		asked = text;
		onsearch(text);
	}

	const focused = () => !!input && (input.getRootNode() as Document | ShadowRoot).activeElement === input;

	function type(text: string) {
		written = text;
		frame?.typed();
		pointed = undefined;
		// The browser can write on its own, as when it fills a form: nobody is choosing
		if (!focused()) return settle();
		ask(query);
		show();
		if (list) list.scrollTop = 0;
	}

	/** A finger that taps a field of a sheet gives no click: the sheet takes the tap and gives the field the focus. */
	let touched = false;
	/** Looks at every press before anyone: one on the name of the field takes the focus away until its click, which gives it back. */
	let named = false;
	function press(event: PointerEvent) {
		const target = event.target as Node;
		named = [...(input?.labels ?? [])].some((one) => one.contains(target));
		touched = event.pointerType === 'touch' && target === input;
	}
	function enter() {
		named = false;
		// The sheet holds its content away while the focus comes, until the next frame
		if (touched) requestAnimationFrame(() => setTimeout(() => focused() && show()));
		touched = false;
	}

	/** The focus left the field and its button, which are one. */
	function away(event: FocusEvent) {
		// The window lost it and not the field
		if (named || focused() || wrap?.contains(event.relatedTarget as Node | null)) return;
		if (open) place.close(false);
		settle();
		answer.left();
	}

	function pressed(event: KeyboardEvent) {
		named = false;
		// While an input method composes, Enter and the arrows are its own (229 is how Safari says it)
		if (event.isComposing || event.keyCode === 229) return;
		if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			if (rest.readonly) return;
			event.preventDefault();
			const step = event.key === 'ArrowDown' ? 1 : -1;
			const was = open;
			show();
			if (!open || !found.length) return;
			// The arrow that opens the list stays in the option it opens at
			const to = !was && active >= 0 ? active : active < 0 && step < 0 ? found.length - 1 : (active + step + found.length) % found.length;
			pointed = found[to].value;
			flushSync();
			reveal();
		} else if (event.key === 'Tab' && open) {
			place.close(false);
		} else if (event.key === 'Enter' && open) {
			// It is of the list, and its form waits for the next one
			event.preventDefault();
			if (found[active]) choose(found[active]);
			else if (!query) {
				place.close(false);
				settle();
			}
		} else if (event.key === 'Enter') {
			settle();
			// Its form is sent with it in this same turn
			flushSync();
			answer.check();
		}
	}

	/** What a screen reader hears of the list: how many there are, or why there are none. */
	const heard = $derived(open ? (says ?? countLabel(found.length)) : '');

	const answer = answers({
		get input() {
			return input;
		},
		get control() {
			return input;
		},
		get empty() {
			return value == null;
		},
		get submitted() {
			return submitted;
		},
		get error() {
			return error;
		},
		problem: undefined
	});

	const first = untrack(() => value);
	$effect(() =>
		onForm(input, {
			// The product reads its form in this same turn
			sent: () => flushSync(settle),
			reset() {
				written = undefined;
				value = given = first;
			}
		})
	);
	// Before the browser checks its form, what was only typed is no choice. Enter in an open list is of the list
	$effect(() => {
		if (!input) return;
		const tries = onTry(input, () => open || flushSync(settle));
		return () => tries.stop();
	});

	/** How tall the list is at rest, and the change of height it is in. */
	let tall = 0;
	let moving: { from: number; to: number; all: Animation[] } | undefined;
	function still() {
		for (const one of moving?.all ?? []) one.cancel();
		moving = undefined;
		if (panel) panel.style.height = '';
	}
	/**
	 * The edge of the list away from its field goes from one height to the other, with its corners, its line and its shadow, from where
	 * it is if it was on its way. The height itself is never animated: the list is as tall as the taller of the two, and a clip shows
	 * as much of it as there is.
	 */
	function stretch() {
		if (!panel || !place.shown) return;
		const before = moving ? moving.from + (moving.to - moving.from) * Number(moving.all[0].effect?.getComputedTiming().progress ?? 1) : tall;
		const side = place.up;
		still();
		place.look();
		const now = (tall = panel.offsetHeight);
		if (!before || Math.abs(before - now) < 1 || side !== place.up || !panel.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const whole = Math.max(before, now);
		panel.style.height = `${whole}px`;
		place.look();
		const radius = parseFloat(getComputedStyle(panel).borderRadius) || 0;
		const cut = (height: number, line = 0) => `inset(${side ? whole - height : 0}px 0px ${side ? 0 : whole - height}px 0px round ${radius - line}px)`;
		const timing = { duration: milliseconds(token(panel, '--motion-base')), easing: token(panel, '--ease-out') || 'ease', fill: 'forwards' } as const;
		const [shadow, fill] = [panel.previousElementSibling as HTMLElement, panel.firstElementChild!];
		shadow.style.transformOrigin = side ? '50% 100%' : '50% 0';
		moving = {
			from: before,
			to: now,
			all: [
				panel.animate([{ clipPath: cut(before) }, { clipPath: cut(now) }], timing),
				fill.animate([{ clipPath: cut(before, 1) }, { clipPath: cut(now, 1) }], timing),
				shadow.animate([{ transform: `scaleY(${before / whole})` }, { transform: `scaleY(${now / whole})` }], timing)
			]
		};
		moving.all[0].onfinish = () => {
			still();
			place.look();
		};
	}
	$effect(() => {
		void found;
		void says;
		if (open) untrack(stretch);
	});
</script>

<svelte:window onpointerdowncapture={press} onresize={() => open && measure()} />

<FieldFrame bind:this={frame} {label} for={id} {optional} {help} error={answer.wrong} {checking} {success}>
	{#snippet children({ answer: said, labelledby, describedby })}
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div bind:this={wrap} class="t-autocomplete" onkeydown={place.onescape} onfocusout={away}>
			<div class={['t-affix t-affix--end', small && 't-field--small']}>
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={SEARCH} /></svg>
				<!-- Without JavaScript its form sends the one of the browser, which only then is seen; with it, a field that no one sees. Never both -->
				{#if !live}
					<select class={['t-input t-autocomplete-native', said === 'error' && 'is-error']} name={rest.name} form={rest.form} required={rest.required} disabled={rest.disabled} aria-labelledby={labelledby} aria-invalid={said === 'error' ? 'true' : rest['aria-invalid']} aria-describedby={describedby} value={value ?? ''}>
						<option value="">{rest.placeholder}</option>
						{#if value != null && !options.some((one) => one.value === value)}<option {value}>{name}</option>{/if}
						{#each options as one (one.value)}<option value={one.value}>{one.label}</option>{/each}
					</select>
				{:else if rest.name}<input type="hidden" name={rest.name} value={value ?? ''} form={rest.form} disabled={rest.disabled} />{/if}
				<input
					autocomplete="off"
					autocapitalize="none"
					spellcheck="false"
					{...rest}
					name={undefined}
					required={live && rest.required}
					{id}
					class={['t-input', said === 'error' && 'is-error', said === 'success' && 'is-ok']}
					type="text"
					role="combobox"
					aria-autocomplete="list"
					aria-expanded={open && found.length > 0}
					aria-controls={open && found.length ? `${uid}-list` : undefined}
					aria-activedescendant={open && active >= 0 ? `${uid}-${active}` : undefined}
					aria-invalid={said === 'error' ? 'true' : rest['aria-invalid']}
					aria-describedby={[describedby, rest['aria-describedby']].filter(Boolean).join(' ') || undefined}
					bind:this={input}
					bind:value={() => written ?? name, type}
					onkeydown={(event) => {
						pressed(event);
						rest.onkeydown?.(event);
					}}
					onfocus={(event) => {
						enter();
						rest.onfocus?.(event);
					}}
					onclick={(event) => {
						show();
						rest.onclick?.(event);
					}}
					oninvalid={(event) => {
						answer.refuse(event);
						rest.oninvalid?.(event);
					}}
				/>
				<!-- The field is one stop of Tab: with the keyboard, its text is deleted -->
				<button type="button" tabindex="-1" class={['t-fieldbtn', (!(written ?? name) || rest.disabled || rest.readonly) && 'is-out']} aria-label={clearLabel} onmousedown={stay} onclick={clear}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CLOSE} /></svg></button>
			</div>
			<!-- It is there before it has something to say: a screen reader does not read a live region that is born with its text -->
			<p class="t-vh" role="status">{heard}</p>
			{#if drawn}
				<div
					class={['t-menu-wrap', place.left !== undefined && 't-menu-wrap--start', place.up && 't-menu-wrap--up', !place.shown && 'is-closed']}
					inert={!place.shown}
					style:left={place.left === undefined ? undefined : `${place.left}px`}
					style:top={place.top === undefined ? undefined : `${place.top}px`}
				>
					<span class="t-menu-shadow"></span>
					<!-- svelte-ignore a11y_no_static_element_interactions -->
					<div bind:this={panel} class="t-menu" style:width="{width}px" onmousedown={stay}>
						<span class="t-menu-fill"></span>
						{#if found.length}
							<div bind:this={list} id="{uid}-list" class="t-autocomplete-list" role="listbox" aria-labelledby={labelledby} tabindex="-1">
								{#each found as one, at (one.value)}
									{@const [before, match, after] = mark(one.label, sought)}
									<button
										type="button"
										role="option"
										tabindex="-1"
										id="{uid}-{at}"
										aria-selected={at === active}
										onpointermove={(event) => over(event, one)}
										onclick={() => choose(one)}><span>{before}{#if match}<mark>{match}</mark>{/if}{after}</span></button
									>
								{/each}
							</div>
						{:else}
							<p class="t-autocomplete-none">{says}</p>
						{/if}
					</div>
				</div>
			{/if}
		</div>
	{/snippet}
</FieldFrame>
