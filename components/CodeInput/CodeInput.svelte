<script lang="ts">
	import '../shared/hold.js';
	import FieldFrame from '../FieldFrame/FieldFrame.svelte';
	interface Props {
		value?: string;
		length?: number;
		/** The name of the field, over the boxes. */
		label: string;
		help?: string;
		/** That it can be left empty, in the words of the product: `opcional`. */
		optional?: string;
		/** The characters the product lets in, tested one at a time after uppercasing. */
		accept?: RegExp;
		inputmode?: 'text' | 'numeric' | 'decimal' | 'tel' | 'search' | 'email' | 'url' | 'none';
		/** What is wrong, in the words of the product. With `true` only the boxes show it, and the text that `describedby` names says what happened. */
		error?: string | boolean;
		/** What it is doing while the product looks for the code. */
		checking?: string;
		/** What the product found with the code. It goes when the code changes. */
		success?: string;
		/** The id of a text of the product that is read after its name, besides its help. */
		describedby?: string;
		oncomplete?: (value: string) => void;
		/** Sends the code in its form: through a hidden input or, without script, as it was typed. */
		name?: string;
	}

	let {
		value = $bindable(''),
		length = 4,
		label,
		help,
		optional,
		accept = /[A-Z0-9]/,
		inputmode = 'text',
		error = false,
		checking,
		success,
		describedby,
		oncomplete,
		name
	}: Props = $props();

	const uid = $props.id();
	let frame = $state<ReturnType<typeof FieldFrame>>();
	let focused = $state(false);
	/** Without script nothing carries what is typed to the hidden input, so until it runs the name is of the input itself. */
	let scripted = $state(false);
	$effect(() => {
		scripted = true;
	});

	const clean = (text: string) =>
		[...text.toUpperCase()].filter((c) => accept.test(c)).slice(0, length).join('');

	function oninput(e: Event) {
		const el = e.currentTarget as HTMLInputElement;
		const was = value.length === length;
		const next = clean(el.value);
		el.value = next;
		if (next !== value) frame?.typed();
		value = next;
		if (!was && next.length === length) oncomplete?.(next);
	}

	const next = $derived(Math.min(value.length, length - 1));
</script>

<FieldFrame bind:this={frame} {label} for={uid} {optional} {help} {error} {checking} {success}>
	{#snippet children({ answer, describedby: said })}
		<div class={['t-code-input', answer === 'error' && 'is-error', answer === 'success' && 'is-ok']} style={length === 4 ? undefined : `--n:${length}`}>
			<input
				id={uid}
				name={scripted ? undefined : name}
				{value}
				maxlength={length}
				aria-invalid={error ? 'true' : undefined}
				aria-describedby={[said, describedby].filter(Boolean).join(' ') || undefined}
				{inputmode}
				autocomplete="one-time-code"
				autocapitalize="characters"
				spellcheck="false"
				onfocus={() => (focused = true)}
				onblur={() => (focused = false)}
				{oninput}
			/>
			{#if name && scripted}<input type="hidden" {name} {value} />{/if}
			{#each { length } as _, i (i)}
				<span class:is-on={focused && i === next} aria-hidden="true"
					>{value[i] ?? ''}{#if focused && i === next && value.length < length}<i></i>{/if}</span
				>
			{/each}
		</div>
	{/snippet}
</FieldFrame>
