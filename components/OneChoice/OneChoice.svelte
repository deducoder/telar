<script lang="ts">
	import '../shared/hold.js';
	import { deprecated } from '../shared/deprecated';
	import Sheet from '../Sheet/Sheet.svelte';

	interface Option {
		value: string;
		label: string;
		/** A second line under the name, such as what the option does or the reason it cannot be chosen. */
		detail?: string;
		disabled?: boolean;
	}

	interface Props {
		options: Option[];
		/** The value chosen; none while nothing is. */
		value: string | undefined;
		/** Name of the group, and title of the sheet that opens when there are more than six options. */
		label: string;
		/** The row that opens the sheet says it while nothing is chosen: "Elige una". */
		placeholder: string;
		doneLabel: string;
		closeLabel: string;
		/** Opens as a section of the sheet under it, as the canvas draws it. */
		section?: boolean;
		onchange?: (value: string) => void;
	}

	let { options, value = $bindable(), label, placeholder, doneLabel, closeLabel, section = true, onchange }: Props = $props();

	deprecated({ component: 'OneChoice', name: 'OneChoice', replacement: 'Choice', removedIn: '0.16.0' });

	const INLINE_MAX = 6;
	const CHEVRON = 'M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z';
	// The radios of one OneChoice are one group of the browser: the arrows move between them and only one is chosen.
	const name = $props.id();

	let open = $state(false);

	const many = $derived(options.length > INLINE_MAX);
	const chosen = $derived(options.find((option) => option.value === value));

	function choose(option: Option) {
		value = option.value;
		onchange?.(option.value);
	}
</script>

{#snippet rows()}
	<div class="t-group" role="radiogroup" aria-label={label}>
		{#each options as option (option.value)}
			<label class="t-line" class:is-off={option.disabled}>
				<span>{option.label}{#if option.detail}{' '}<small>{option.detail}</small>{/if}</span>
				<input type="radio" class="t-radio" {name} value={option.value} checked={value === option.value} disabled={option.disabled} onchange={() => choose(option)} />
			</label>
		{/each}
	</div>
{/snippet}

{#if many}
	<div class="t-group" role="group" aria-label={label}>
		<div class="t-dl">
			<button type="button" class="t-dl-row" aria-haspopup="dialog" onclick={() => (open = true)}>
				<span>{chosen?.label ?? placeholder}</span>
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CHEVRON} /></svg>
			</button>
		</div>
	</div>
	<Sheet bind:open {section} size="full" title={label} {closeLabel} {doneLabel} internalHead onsubmit={() => (open = false)}>
		{@render rows()}
	</Sheet>
{:else}
	{@render rows()}
{/if}
