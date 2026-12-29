<script lang="ts">
	import { untrack } from 'svelte';
	import '../shared/hold.js';
	import { isRow } from '../shared/in-list';
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { lineError } from '../shared/line-error.svelte';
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
	const listed = isRow();
	/** What it came with: the browser and `bind:checked` go back to it when its form is reset. */
	const initial = untrack(() => checked);

	const wrong = lineError(() => error);
</script>

{#snippet row()}
	<!-- The name is only `label`: the second line and the error are read after it, as the help and the error of a Field -->
	<label class="t-line" class:is-off={disabled}>
		<span>
			<span id="{uid}-name">{label}</span>{#if detail}{' '}<small id="{uid}-detail">{detail}</small>{/if}<span class="t-line-error" class:is-on={wrong.shown} role="status" id="{uid}-error" {@attach wrong.attach}><span>{#if wrong.says}<svg class="t-ico" viewBox={STATUS_SYMBOLS.failed.viewBox} aria-hidden="true">{@html symbolMarkup('failed')}</svg><span>{wrong.says}</span>{/if}</span></span>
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
			aria-invalid={wrong.shown ? 'true' : rest['aria-invalid']}
			aria-describedby={[detail && `${uid}-detail`, wrong.shown && `${uid}-error`, rest['aria-describedby']].filter(Boolean).join(' ') || undefined}
		/>
	</label>
{/snippet}

{#if listed}<li>{@render row()}</li>{:else}{@render row()}{/if}
