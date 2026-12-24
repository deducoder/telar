<script lang="ts">
	import { untrack } from 'svelte';
	import '../shared/hold.js';
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { STATUS_SYMBOLS, symbolMarkup } from '../shared/status';

	interface Props extends Omit<HTMLInputAttributes, 'checked' | 'type' | 'role' | 'class' | 'children'> {
		label: string;
		/** A second line under the name: what it does, or why it cannot be touched. */
		detail?: string;
		checked?: boolean;
		disabled?: boolean;
		/** What is wrong, in the words of the product. It shows at once under the second line, since a switch applies when it is touched. */
		error?: string;
	}

	let { label, detail, checked = $bindable(false), disabled = false, error, ...rest }: Props = $props();

	const uid = $props.id();
	/** What it came with: the browser and `bind:checked` go back to it when its form is reset. */
	const initial = untrack(() => checked);

	/** The error that is leaving: its text stays until its line has closed. */
	let last = $state<string>();
	$effect.pre(() => {
		if (error) last = error;
	});
	function closed(event: TransitionEvent) {
		if (event.propertyName === 'visibility' && !error) last = undefined;
	}
</script>

<!-- The name is only `label`: the second line and the error are read after it, as the help and the error of a Field -->
<label class="t-line" class:is-off={disabled}>
	<span>
		<span id="{uid}-name">{label}</span>{#if detail}{' '}<small id="{uid}-detail">{detail}</small>{/if}<span class="t-line-error" class:is-on={error} role="status" id="{uid}-error" ontransitionend={closed}><span>{#if error || last}<svg class="t-ico" viewBox={STATUS_SYMBOLS.failed.viewBox} aria-hidden="true">{@html symbolMarkup('failed')}</svg><span>{error || last}</span>{/if}</span></span>
	</span>
	<input
		aria-labelledby={rest['aria-label'] ? undefined : `${uid}-name`}
		defaultChecked={initial}
		{...rest}
		type="checkbox"
		role="switch"
		class="t-switch"
		{disabled}
		bind:checked
		aria-invalid={error ? 'true' : rest['aria-invalid']}
		aria-describedby={[detail && `${uid}-detail`, error && `${uid}-error`, rest['aria-describedby']].filter(Boolean).join(' ') || undefined}
	/>
</label>
