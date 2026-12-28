<script lang="ts">
	import { flushSync, untrack } from 'svelte';
	import type { HTMLSelectAttributes } from 'svelte/elements';
	import { MediaQuery } from 'svelte/reactivity';
	import '../shared/hold.js';
	import { answers } from '../shared/answers.svelte';
	import { onForm } from '../shared/form';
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
		/** Where the list of the loose form lines up with it. Without it, at its start; in a row (`t-line`), at its end. A field is as wide as its list. */
		align?: 'start' | 'center' | 'end';
		/** What it says while nothing is chosen. */
		placeholder?: string;
		/** What it says while it has no options, when it is off. */
		emptyLabel?: string;
		/** The drawing of an icon at the start, while the option chosen brings none. */
		icon?: string;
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

	let { options, value = $bindable(), label, compact, align, placeholder = 'Elige una', emptyLabel = 'No hay opciones', icon, help, optional, error, checking, success, submitted = false, onchange, ...rest }: Props = $props();

	const DOWN = 'M480-344 240-584l56-56 184 184 184-184 56 56-240 240Z';
	const uid = $props.id();
	const id = $derived(rest.id ?? uid);

	let control = $state<HTMLSelectElement>();
	let frame = $state<ReturnType<typeof FieldFrame>>();
	const chosen = $derived(options.find((one) => one.value === value));

	/** The loose form has no room for words: its edge is marked, and they are only heard. */
	const failed = $derived(compact ? error : undefined);
	const says = $derived(chosen?.label ?? (options.length ? placeholder : emptyLabel));
	const sign = $derived(chosen?.icon ?? icon);

	const able = !!globalThis.matchMedia && !!globalThis.CSS?.supports?.('appearance', 'base-select');
	/** Asked only where it matters: a test of a product can run without `matchMedia`. */
	const fine = able ? new MediaQuery('(hover:hover) and (pointer:fine)') : undefined;
	/** What the server draws, and what is there until the page runs, is the list of the browser, with the text of each option. */
	let live = $state(false);
	$effect(() => {
		live = true;
	});
	/** Options with more than a name: the list of a phone would leave it out. */
	const rich = $derived(options.some((one) => one.detail || one.icon));
	/** The list is the one of Telar, where the browser can draw it: with a mouse always, and with a finger when the options say more than a name. */
	const own = $derived(live && able && (rich || !!fine?.current));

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
	/** Ends a list with more than fits in the middle of the name of a row, never between two, under a whole name nor in the name of a group. Its rows have a size only while it is open. */
	function cut() {
		const rows = [...control!.options].filter((one) => one.offsetHeight);
		if (!rows.length) return;
		const box = control!.getBoundingClientRect();
		const room = Math.max(box.top, document.documentElement.clientHeight - box.bottom) - 16;
		const start = (rows[0].closest('optgroup') ?? rows[0]).getBoundingClientRect().top;
		const at = rows.map((one) => one.getBoundingClientRect()).map(({ top, bottom }) => ({ middle: top + NAME - start + AROUND + 1, end: bottom - start + 2 * AROUND }));
		const most = Math.min(MOST, room);
		const tall = at.at(-1)!.end <= most ? at.at(-1)!.end : (at.findLast((one) => one.middle <= most) ?? at[0]).middle;
		control!.style.setProperty('--t-select-tall', `${tall}px`);
		// The browser took the chosen one to its place in a list of another height. Only the list moves, never the page
		const show = (one: HTMLElement) => one.scrollIntoView({ block: 'nearest', behavior: 'instant', container: 'nearest' } as ScrollIntoViewOptions);
		const now = rows.findIndex((one) => one.selected);
		const { scrollX: left, scrollY: top } = window;
		show(rows[0]);
		if (now > 0 && at[now].end - AROUND > tall) show(rows[now]);
		if (window.scrollY !== top || window.scrollX !== left) window.scrollTo({ left, top, behavior: 'instant' });
		// It comes from the side of its field and goes back to it
		const from = rows[0].getBoundingClientRect().top < control!.getBoundingClientRect().top ? '8px' : '-8px';
		if (from === (control!.style.getPropertyValue('--t-select-from') || '-8px')) return;
		control!.style.setProperty('--t-select-from', from);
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
		if (control) control.value = chosen?.value ?? '';
	}
	$effect(() => {
		void options;
		show();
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

	function choose(next: string) {
		value = next || null;
		frame?.typed();
		onchange?.(value);
	}
</script>

{#snippet ico(d: string, name?: string)}<svg class={['t-ico', name]} viewBox="0 -960 960 960" aria-hidden="true"><path {d} /></svg>{/snippet}

{#snippet each(all: Option[])}
	{#each all as one (one.value)}
		<option value={one.value} disabled={off(one)}>{#if own}{#if one.icon}{@render ico(one.icon)}{/if}<span>{one.label}{#if one.detail}{' '}<small>{one.detail}</small>{/if}</span>{:else}{text(one)}{/if}</option>
	{/each}
{/snippet}

{#snippet piece(now?: Answer, describedby?: string)}
	<div class={['t-select', compact && 't-select--compact', compact && align && `t-select--${align}`, !chosen && 'is-empty', sign && 'has-icon', rich && 't-select--rich']}>
		<select
			{...rest}
			{id}
			class={compact ? failed && 'is-error' : ['t-input', now === 'error' && 'is-error', now === 'success' && 'is-ok']}
			aria-label={compact ? label : rest['aria-label']}
			aria-invalid={now === 'error' || failed ? 'true' : rest['aria-invalid']}
			aria-describedby={[describedby, failed && `${uid}-error`, rest['aria-describedby']].filter(Boolean).join(' ') || undefined}
			bind:this={control}
			disabled={rest.disabled || !options.length}
			value={chosen?.value ?? ''}
			onchange={(event) => choose(event.currentTarget.value)}
			onblur={(event) => {
				answer.left();
				rest.onblur?.(event);
			}}
			oninvalid={(event) => {
				answer.refuse(event);
				rest.oninvalid?.(event);
			}}
		>
			{#if own}<button type="button"><span>{says}</span></button>{/if}
			<!-- With `optional` it is one more choice, which leaves it empty again -->
			{#if optional || !chosen}<option value="" disabled={!optional} hidden={!optional}>{options.length ? placeholder : emptyLabel}</option>{/if}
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
