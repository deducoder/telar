<script lang="ts">
	import '../shared/hold.js';
	interface Props {
		value?: string;
		length?: number;
		label: string;
		/** The characters the product lets in, tested one at a time after uppercasing. */
		accept?: RegExp;
		inputmode?: 'text' | 'numeric' | 'decimal' | 'tel' | 'search' | 'email' | 'url' | 'none';
		error?: boolean;
		/** The id of the help text, which says what happened when there is an error. */
		describedby?: string;
		oncomplete?: (value: string) => void;
		/** Sends the value in a form without script, through a hidden input. */
		name?: string;
	}

	let {
		value = $bindable(''),
		length = 4,
		label,
		accept = /[A-Z0-9]/,
		inputmode = 'text',
		error = false,
		describedby,
		oncomplete,
		name
	}: Props = $props();

	let focused = $state(false);

	const clean = (text: string) =>
		[...text.toUpperCase()].filter((c) => accept.test(c)).slice(0, length).join('');

	function oninput(e: Event) {
		const el = e.currentTarget as HTMLInputElement;
		const was = value.length === length;
		const next = clean(el.value);
		el.value = next;
		value = next;
		if (!was && next.length === length) oncomplete?.(next);
	}

	const next = $derived(Math.min(value.length, length - 1));
</script>

<div class="t-code-input" class:is-error={error} style={length === 4 ? undefined : `--n:${length}`}>
	<input
		{value}
		maxlength={length}
		aria-label={label}
		aria-invalid={error ? 'true' : undefined}
		aria-describedby={describedby}
		{inputmode}
		autocomplete="one-time-code"
		autocapitalize="characters"
		spellcheck="false"
		onfocus={() => (focused = true)}
		onblur={() => (focused = false)}
		{oninput}
	/>
	{#if name}<input type="hidden" {name} {value} />{/if}
	{#each { length } as _, i (i)}
		<span class:is-on={focused && i === next} aria-hidden="true"
			>{value[i] ?? ''}{#if focused && i === next && value.length < length}<i></i>{/if}</span
		>
	{/each}
</div>
