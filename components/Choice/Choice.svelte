<script lang="ts" generics="M extends boolean = false">
	import { flushSync, untrack, type Snippet } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import '../shared/hold.js';
	import Button from '../Button/Button.svelte';
	import Dialog from '../Dialog/Dialog.svelte';
	import FieldFrame from '../FieldFrame/FieldFrame.svelte';
	import { byKeyboard } from '../Layer/Layer.svelte';
	import Sheet from '../Sheet/Sheet.svelte';
	import { warnOnce } from '../shared/deprecated';
	import { onForm } from '../shared/form';
	import { inSheet } from '../shared/in-sheet';
	import { onLeft } from '../shared/leave';

	interface Option {
		value: string;
		label: string;
		/** A second line under the name: what the option does, or why it cannot be chosen. */
		detail?: string;
		disabled?: boolean;
		/** What else it asks for: they open under its row while it is chosen. With them the options always stay in sight. */
		fields?: Snippet;
	}

	interface Props {
		options: Option[];
		/** Several can be chosen: each option takes a square in place of a circle, and the value is a list. */
		multiple?: M;
		/** The value chosen; `null` while nothing is. With `multiple`, the ones chosen, in the order of `options`. It can start as `undefined`. */
		value?: M extends true ? string[] : string | null;
		/** The name of the group, over it. */
		label: string;
		/** Only with `multiple`: the text of a first row that marks every option, like `Todos`. It is not an option: it is not sent. */
		all?: string;
		help?: string;
		/** What is wrong, in the words of the product. It shows after leaving the group or when its form is sent. */
		error?: string;
		/** The product sets it when the form is sent, so the error shows even if nobody touched the group. */
		submitted?: boolean;
		/** Sends what is chosen in a form, also without JavaScript. */
		name?: string;
		/** With more than six options, what their row says while nothing is chosen. */
		placeholder?: string;
		/** With more than six options and `multiple`, the first line of their row: the names of the ones chosen. */
		summary?: (chosen: Option[]) => string;
		/** With more than six options and `multiple`, the second line of their row: how many are chosen. */
		count?: (chosen: number, total: number) => string;
		doneLabel?: string;
		closeLabel?: string;
		onchange?: (value: M extends true ? string[] : string) => void;
	}

	let { options, multiple, value = $bindable(), label, all, help, error, submitted = false, name, placeholder = 'Elige una', summary = (chosen) => chosen.map((option) => option.label).join(', '), count = (chosen, total) => `${chosen} de ${total}`, doneLabel = 'Listo', closeLabel = 'Cerrar', onchange }: Props = $props();

	const uid = $props.id();

	const INLINE_MAX = 6;
	const CHEVRON = 'M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z';
	/** More options than fit in a form: one row says what is chosen and opens them in a sheet on a phone and in a dialog from 600. Never when one opens its own fields, which are of the form. */
	const many = $derived(options.length > INLINE_MAX && !options.some((option) => option.fields));
	$effect(() => {
		if (many && !multiple) warnOnce('Choice', 'the row that opens more than six options to choose one is deprecated, use `Select`; it is removed in v0.17.0.');
	});
	let open = $state(false);
	/** In a sheet, its list is one more section of it: the arrow goes back to that sheet. From a page there is nowhere to go back to, and it is closed. */
	const within = inSheet();
	/** Asked only by the one that opens them: where there is no `matchMedia`, the rest is drawn too. */
	const tablet = $derived(many ? new MediaQuery('min-width: 600px') : undefined);
	const BACK = 'm313-440 224 224-57 56-320-320 320-320 57 56-224 224h487v80H313Z';
	const CHECK = 'M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z';
	const CLOSE = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';

	let group = $state<HTMLElement>();
	/** The ones of its options, never the ones of a piece inside their fields. */
	const inputs = () => [...(group?.querySelectorAll<HTMLInputElement>(':scope > .t-line:not(.t-line--all) > input') ?? [])];

	/** The closed fields are kept out of the form once the page runs: without JavaScript nothing could turn them on again when their option is chosen. */
	let live = $state(false);
	$effect(() => {
		live = true;
	});

	/** The option the keyboard brought the focus to. Safari does not take the radio the arrows reach as `:focus-visible`, so its row would draw no ring: this marks it instead. */
	let keyed = $state<string>();

	/** What is chosen, one or several. */
	const values = $derived(value == null ? [] : [value as string | string[]].flat());
	const chosen = $derived(options.filter((option) => values.includes(option.value)));

	/** The group was left, or its form was sent. */
	let left = $state(false);
	const check = () => (left = true);
	/** An option was chosen after its error came out: what was missing is there, until the product says another error or its form is sent again. */
	let fixed = $state(false);
	$effect.pre(() => {
		void error;
		fixed = false;
	});
	const wrong = $derived((left || submitted) && !fixed ? error : undefined);

	function give(next: string[]) {
		fixed = next.length > 0;
		value = (multiple ? next : next[0]) as typeof value;
		onchange?.((multiple ? next : next[0]) as M extends true ? string[] : string);
	}

	function choose(option: Option) {
		if (!multiple) return give([option.value]);
		give(options.filter((one) => values.includes(one.value) !== (one.value === option.value)).map((one) => one.value));
	}

	/** The options the row that marks every one stands for: the ones that can be touched or, when none can, all. */
	const touchable = $derived(options.some((option) => !option.disabled) ? options.filter((option) => !option.disabled) : options);
	const every = $derived(touchable.length > 0 && touchable.every((option) => values.includes(option.value)));
	const half = $derived(!every && touchable.some((option) => values.includes(option.value)));
	let whole = $state<HTMLInputElement>();

	/** What cannot be touched stays as it is. */
	function chooseAll() {
		give(options.filter((option) => (option.disabled ? values.includes(option.value) : !every)).map((option) => option.value));
	}

	let leaving: ReturnType<typeof onLeft> | undefined;
	/** A list is copied: the product can change its own one, also the one a reset gives it. */
	const copy = (given: typeof value) => (Array.isArray(given) ? [...given] : given) as typeof value;
	/** What it came with: its form goes back to it when it is reset. */
	const initial = untrack(() => copy(value));
	$effect(() => {
		// Its form is looked for from one of its options, which the product can change
		void options;
		const first = many ? group?.querySelector('button') : inputs()[0];
		if (!first) return;
		/** Leaving the group says what is wrong, once nobody is pressing. */
		const mine = (leaving = onLeft(first, check));
		const forget = onForm(first, {
			sent() {
				check();
				fixed = false;
			},
			reset() {
				mine.forget();
				left = fixed = false;
				value = copy(initial);
				flushSync();
				// The browser has put its own marks, which the ones of the value can be equal to
				for (const input of inputs()) input.checked = values.includes(input.value);
				if (whole) whole.checked = every;
			}
		});
		return () => {
			mine.stop();
			forget?.();
		};
	});

	/** From one option to another the group is not left. */
	function away(event: FocusEvent) {
		if (!open && !group?.contains(event.relatedTarget as Node | null)) leaving?.left();
	}
	/** Closing the sheet leaves the group too, even on a phone, where a row that is tapped does not take the focus. */
	let opened = false;
	$effect(() => {
		if (opened && !open) leaving?.left();
		opened = open;
	});
</script>

{#snippet rows()}
	{#if multiple && all}
		{@const off = touchable.every((option) => option.disabled)}
		<label class="t-line t-line--all" class:is-off={off}>
			<span>{all}</span>
			<input type="checkbox" class="t-check" checked={every} indeterminate={half} disabled={off} onchange={chooseAll} bind:this={whole} />
		</label>
	{/if}
	{#each options as option (option.value)}
		<label class="t-line" class:is-off={option.disabled}>
			<span>{option.label}{#if option.detail}{' '}<small>{option.detail}</small>{/if}</span>
			<input
				type={multiple ? 'checkbox' : 'radio'}
				class={[multiple ? 't-check' : 't-radio', keyed === option.value && 'is-focus']}
				name={name ?? (multiple ? undefined : uid)}
				value={option.value}
				checked={values.includes(option.value)}
				disabled={option.disabled}
				onchange={() => choose(option)}
				onfocus={() => (keyed = byKeyboard() ? option.value : undefined)}
				onblur={() => (keyed = undefined)}
			/>
		</label>
		{#if option.fields}
			<div class="t-line-fields">
				<fieldset aria-label={option.label} disabled={option.disabled || (live && !values.includes(option.value))}>{@render option.fields()}</fieldset>
			</div>
		{/if}
	{/each}
{/snippet}

<FieldFrame {label} {help} error={wrong}>
	{#snippet children({ answer, labelledby, describedby })}
		<div
			class={['t-group', answer === 'error' && 'is-error']}
			role={multiple || many ? 'group' : 'radiogroup'}
			aria-labelledby={labelledby}
			aria-describedby={describedby}
			aria-invalid={!multiple && !many && answer === 'error' ? 'true' : undefined}
			bind:this={group}
			onfocusin={() => leaving?.forget()}
			onfocusout={away}
		>
			{#if many}
				{#each chosen as one (one.value)}
					{#if name && !one.disabled}<input type="hidden" {name} value={one.value} />{/if}
				{/each}
				<div class="t-dl">
					<button type="button" class={['t-dl-row', multiple && 't-dl-row--2']} aria-haspopup="dialog" onclick={() => (open = true)}>
						{#if multiple}
							<span><b>{chosen.length ? summary(chosen) : placeholder}</b><small>{count(chosen.length, options.length)}</small></span>
						{:else}
							<span>{chosen[0]?.label ?? placeholder}</span>
						{/if}
						<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CHEVRON} /></svg>
					</button>
				</div>
			{:else}
				{@render rows()}
			{/if}
		</div>
	{/snippet}
</FieldFrame>

<!-- A form of its own: written in the one of the product, its options would be sent with the hidden fields, and Enter would send that form -->
{#snippet list()}
	<form
		id="{uid}-form"
		onsubmit={(event) => {
			event.preventDefault();
			event.stopPropagation();
			open = false;
		}}
	>
		<div class="t-group" role={multiple ? 'group' : 'radiogroup'} aria-label={label}>{@render rows()}</div>
	</form>
{/snippet}

{#if many && tablet?.current}
	<Dialog bind:open {label}>
		{#snippet header()}
			<div class="t-dialog-title">
				<h4>{label}</h4>
				<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label={closeLabel} onclick={() => (open = false)}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CLOSE} /></svg></button>
			</div>
		{/snippet}
		{@render list()}
		{#snippet footer()}<div class="t-dialog-end"><Button type="submit" form="{uid}-form">{doneLabel}</Button></div>{/snippet}
	</Dialog>
{:else if many}
	<Sheet bind:open section size="full" {label}>
		{#snippet header()}
			<div class="t-sheet-head">
				<button type="button" class="t-iconbtn" aria-label={within ? 'Regresar' : closeLabel} onclick={() => (open = false)}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={within ? BACK : CLOSE} /></svg></button>
				<div><h4>{label}</h4></div>
				<button type="submit" form="{uid}-form" class="t-iconbtn t-iconbtn--primary" aria-label={doneLabel}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CHECK} /></svg></button>
			</div>
		{/snippet}
		{@render list()}
	</Sheet>
{/if}
