<script lang="ts">
	import '../shared/hold.js';
	import { byKeyboard } from '../Layer/Layer.svelte';
	import { deprecated } from '../shared/deprecated';
	interface Option {
		value: string;
		label: string;
		disabled?: boolean;
		/** Swatches: the color of the dot. */
		color?: string;
		/** Tiles: the sample shown above the label. */
		sample?: string;
		/** Tiles: the CSS font family the sample is written in, like `Georgia, serif`. The label stays in Telar's. */
		font?: string;
		/** Rows: the text at the right, like a price or "14 días". */
		trailing?: string;
		/** Rows: why a disabled option cannot be chosen, said at the right instead of its trailing text. A segmented control has no place
		 * for it: it leaves out what is not available. */
		reason?: string;
	}

	interface Props {
		options: Option[];
		value: string;
		label: string;
		kind?: 'segmented' | 'swatches' | 'tiles' | 'rows';
		onchange?: (value: string) => void;
		/** Sends the value in a form, also without script. Every kind draws real radios named by it, so the option is chosen and sent
		 * with no script; without a name, swatches, tiles and the segmented control are buttons. */
		name?: string;
	}

	let { options, value = $bindable(), label, kind = 'segmented', onchange, name }: Props = $props();

	$effect(() => {
		if (kind === 'rows') deprecated({ component: 'OptionGroup', name: 'kind.rows', replacement: 'Choice', removedIn: '0.16.0' });
	});

	// A segmented control is a control: it shows only what can be chosen, and with fewer than two it is not drawn
	const segments = $derived(options.filter((o) => !o.disabled));
	const drawn = $derived(kind === 'segmented' ? segments : options);

	const enabled = $derived(options.filter((o) => !o.disabled));
	const stop = $derived(
		enabled.some((o) => o.value === value) ? value : (enabled[0]?.value ?? '')
	);

	function choose(o: Option) {
		if (o.disabled || o.value === value) return;
		value = o.value;
		onchange?.(o.value);
	}

	function onkeydown(e: KeyboardEvent, from: number) {
		const idx = enabled.findIndex((o) => o === options[from]);
		let to = -1;
		if (e.key === 'ArrowRight' || e.key === 'ArrowDown') to = (idx + 1) % enabled.length;
		else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp')
			to = (idx - 1 + enabled.length) % enabled.length;
		else if (e.key === 'Home') to = 0;
		else if (e.key === 'End') to = enabled.length - 1;
		else return;
		e.preventDefault();
		const next = enabled[to];
		choose(next);
		(e.currentTarget as HTMLElement).parentElement!
			.querySelectorAll<HTMLElement>('[role="radio"]')
			[drawn.indexOf(next)]?.focus();
	}

	const groupClass = $derived(
		kind === 'swatches' ? 't-swatches' : kind === 'tiles' ? 't-tiles' : 't-seg'
	);
	const uid = $props.id();
	const shown = $derived(drawn.findIndex((o) => o.value === value));
	// The mark slides only once the page runs: without JavaScript the radios move it with CSS alone, and it jumps
	let live = $state(false);
	$effect(() => {
		live = true;
	});

	// Which way the indicator travels, set before --shown changes so its leading edge is the one that leaves first.
	let last = -1;
	let dir = $state<'r' | 'l'>('r');
	$effect.pre(() => {
		if (shown === last) return;
		if (last >= 0 && shown >= 0) dir = shown > last ? 'r' : 'l';
		last = shown;
	});
	// The radio the keyboard brought the focus to. Safari does not take the one the arrows reach as `:focus-visible`, so it
	// would draw no ring: this marks it instead.
	let keyed = $state<string>();
	const itemClass = $derived(kind === 'swatches' ? 't-swatch' : kind === 'tiles' ? 't-tile' : '');
</script>

{#if kind === 'rows'}
	<div class="t-field" role="radiogroup" aria-label={label}>
		{#each options as o (o.value)}
			<label class="t-choice" class:is-off={o.disabled}>
				<input type="radio" class="t-radio" name={name ?? uid} value={o.value} checked={o.value === value} disabled={o.disabled} onchange={() => choose(o)} />
				<span>{o.label}</span>
				{#if o.disabled && o.reason}<span class="x">{o.reason}</span>{:else if o.trailing}<span class="x">{o.trailing}</span>{/if}
			</label>
		{/each}
	</div>
{:else if kind === 'segmented' && segments.length < 2}
	<!-- Nothing to choose -->
{:else if kind === 'segmented' && name}
	<div class="t-seg" role="radiogroup" aria-label={label} data-dir={dir} data-live={live ? '' : undefined} style="--segs:{segments.length}">
		<span class="t-seg-ind" aria-hidden="true"></span>
		{#each segments as o (o.value)}
			<label><input type="radio" {name} value={o.value} checked={o.value === value} class:is-focus={keyed === o.value} onchange={() => choose(o)} onfocus={() => (keyed = byKeyboard() ? o.value : undefined)} onblur={() => (keyed = undefined)} /><span>{o.label}</span></label>
		{/each}
	</div>
{:else if name && kind !== 'segmented'}
	<!-- With a name each swatch or tile is a real radio under its label, so it is chosen and sent without JavaScript too -->
	<div class={groupClass} role="radiogroup" aria-label={label}>
		{#each options as o (o.value)}
			<label class={itemClass} style={kind === 'swatches' && o.color ? `background:${o.color}` : undefined}>
				<input type="radio" {name} value={o.value} checked={o.value === value} disabled={o.disabled} aria-label={kind === 'swatches' ? o.label : undefined} class:is-focus={keyed === o.value} onchange={() => choose(o)} onfocus={() => (keyed = byKeyboard() ? o.value : undefined)} onblur={() => (keyed = undefined)} />
				{#if kind === 'tiles'}<b style={o.font ? `font-family:${o.font}` : undefined}>{o.sample}</b><span>{o.label}</span>{/if}
			</label>
		{/each}
	</div>
{:else}
<div class={groupClass} role="radiogroup" aria-label={label} data-dir={kind === 'segmented' ? dir : undefined}
	style={kind === 'segmented' && shown >= 0 ? `--segs:${drawn.length};--shown:${shown}` : undefined}
>
	{#if kind === 'segmented' && shown >= 0}<span class="t-seg-ind" aria-hidden="true"></span>{/if}
	{#each drawn as o (o.value)}
		<button
			type="button"
			class={itemClass || undefined}
			role="radio"
			aria-checked={o.value === value}
			aria-label={kind === 'swatches' ? o.label : undefined}
			disabled={o.disabled}
			tabindex={o.value === stop ? 0 : -1}
			style={kind === 'swatches' && o.color ? `background:${o.color}` : undefined}
			onclick={() => choose(o)}
			onkeydown={(e) => onkeydown(e, options.indexOf(o))}
		>
			{#if kind === 'tiles'}
				<b style={o.font ? `font-family:${o.font}` : undefined}>{o.sample}</b><span>{o.label}</span>
			{:else if kind === 'segmented'}
				{o.label}
			{/if}
		</button>
	{/each}
</div>
{/if}
