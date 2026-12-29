<script lang="ts">
	import { untrack } from 'svelte';
	import '../shared/hold.js';
	import { isRow } from '../shared/in-list';
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { onFree } from '../shared/leave';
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

	let line = $state<HTMLElement>();
	/** The error its line shows: the one of the product, at once or, while somebody is pressing, on the release. */
	let shown = $state(untrack(() => error));
	/** The error that is leaving: its text stays until its line has closed. */
	let last = $state<string>();
	function closed(event: TransitionEvent) {
		if (event.propertyName === 'visibility' && !shown) last = undefined;
	}

	/** The line that was opening or closing when a press started stays where it was until the release. */
	let still: Animation[] = [];
	let turn: ReturnType<typeof onFree> | undefined;
	$effect.pre(() => {
		const mine = (turn = onFree({
			hold() {
				still = line?.getAnimations?.({ subtree: true }).filter((one) => one.playState === 'running') ?? [];
				for (const one of still) {
					one.pause();
					// It stops here and not in the next frame
					one.currentTime = one.currentTime;
				}
			},
			free() {
				// One that the product replaced meanwhile is over, and playing it would start it again
				for (const one of still) if (one.playState === 'paused') one.play();
				still = [];
			}
		}));
		return mine.stop;
	});
	$effect.pre(() => {
		void error;
		turn?.run(() => {
			shown = error;
			if (shown) last = shown;
		});
	});
</script>

{#snippet row()}
	<!-- The name is only `label`: the second line and the error are read after it, as the help and the error of a Field -->
	<label class="t-line" class:is-off={disabled}>
		<span>
			<span id="{uid}-name">{label}</span>{#if detail}{' '}<small id="{uid}-detail">{detail}</small>{/if}<span class="t-line-error" class:is-on={shown} role="status" id="{uid}-error" ontransitionend={closed} bind:this={line}><span>{#if shown || last}<svg class="t-ico" viewBox={STATUS_SYMBOLS.failed.viewBox} aria-hidden="true">{@html symbolMarkup('failed')}</svg><span>{shown || last}</span>{/if}</span></span>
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
			aria-invalid={shown ? 'true' : rest['aria-invalid']}
			aria-describedby={[detail && `${uid}-detail`, shown && `${uid}-error`, rest['aria-describedby']].filter(Boolean).join(' ') || undefined}
		/>
	</label>
{/snippet}

{#if listed}<li>{@render row()}</li>{:else}{@render row()}{/if}
