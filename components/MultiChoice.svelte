<script lang="ts">
	import Sheet from './Sheet.svelte';

	interface Option {
		value: string;
		label: string;
		/** A second text on the right of the choice row, such as the reason it cannot be chosen. */
		detail?: string;
		disabled?: boolean;
	}

	interface Props {
		options: Option[];
		/** The values chosen, in the order of `options`. */
		value: string[];
		/** Name of the group, and title of the sheet that opens when there are more than six options. */
		label: string;
		/** The names of what is chosen, as the first line of the row: "Dos, Cinco". */
		summary: (chosen: Option[]) => string;
		/** The count, as the second line of the row: "2 de 9". */
		count: (chosen: number, total: number) => string;
		doneLabel: string;
		closeLabel: string;
		/** Opens as a section of the sheet under it, as the canvas draws it. */
		section?: boolean;
		onchange?: (value: string[]) => void;
	}

	let { options, value = $bindable(), label, summary, count, doneLabel, closeLabel, section = true, onchange }: Props = $props();

	const INLINE_MAX = 6;
	const CHEVRON = 'M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z';

	let open = $state(false);

	const many = $derived(options.length > INLINE_MAX);
	const chosen = $derived(options.filter((option) => value.includes(option.value)));

	function toggle(option: Option) {
		const next = options.filter((o) => (o.value === option.value ? !value.includes(o.value) : value.includes(o.value))).map((o) => o.value);
		value = next;
		onchange?.(next);
	}

	function keydown(event: KeyboardEvent) {
		if (event.key === ' ' || event.key === 'Enter') {
			event.preventDefault();
			open = true;
		}
	}
</script>

{#snippet rows()}
	{#each options as option (option.value)}
		<label class="t-choice" class:is-off={option.disabled}>
			<input type="checkbox" class="t-check" checked={value.includes(option.value)} disabled={option.disabled} onchange={() => toggle(option)} />
			<span>{option.label}</span>
			{#if option.detail}<span class="x">{option.detail}</span>{/if}
		</label>
	{/each}
{/snippet}

{#if many}
	<div class="t-group" role="group" aria-label={label}>
		<div class="t-dl">
			<a
				class="t-dl-row t-dl-row--2"
				href="#"
				role="button"
				aria-haspopup="dialog"
				onclick={(event) => {
					event.preventDefault();
					open = true;
				}}
				onkeydown={keydown}
			>
				<span><b>{summary(chosen)}</b><small>{count(chosen.length, options.length)}</small></span>
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CHEVRON} /></svg>
			</a>
		</div>
	</div>
	<Sheet bind:open {section} size="full" title={label} {closeLabel}>
		<div class="t-field">{@render rows()}</div>
		{#snippet action()}
			<button type="button" class="t-btn t-btn--primary t-btn--block" onclick={() => (open = false)}>{doneLabel}</button>
		{/snippet}
	</Sheet>
{:else}
	<div class="t-field" role="group" aria-label={label}>{@render rows()}</div>
{/if}
