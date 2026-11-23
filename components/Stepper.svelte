<script lang="ts">
	interface Props {
		value: number;
		min?: number;
		max?: number;
		variant?: 'default' | 'small' | 'field';
		decreaseLabel: string;
		increaseLabel: string;
		/** Label of the button that replaces "less" at the minimum of a small stepper. */
		removeLabel?: string;
		/** What a small stepper says when it reaches its max, e.g. "Max 2"; it is read aloud, not shown. */
		maxText?: string;
		/** Label of the field and the range text its help shows, e.g. "From 1 to 10.". */
		label?: string;
		rangeText?: string;
		onremove?: () => void;
		/** Sends the value in a form without script, through a hidden input. */
		name?: string;
	}

	let {
		value = $bindable(),
		min = 1,
		max = Infinity,
		variant = 'default',
		decreaseLabel,
		increaseLabel,
		removeLabel = 'Quitar',
		maxText = '',
		label = '',
		rangeText = '',
		onremove,
		name
	}: Props = $props();

	const uid = $props.id();
	const FIRST = 400;
	const EVERY = 100;

	const MINUS = 'M200-440v-80h560v80H200Z';
	const PLUS = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';
	const TRASH =
		'M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z';

	let draft = $state<string | undefined>();
	let invalid = $state(false);
	let delay: ReturnType<typeof setTimeout> | undefined;
	let repeat: ReturnType<typeof setInterval> | undefined;
	let pressed = false;

	const small = $derived(variant === 'small');
	const field = $derived(variant === 'field');
	// A stepper that starts at 0 never removes: its less just stops at 0
	const removing = $derived(small && min > 0 && value <= min);
	const atMax = $derived(value >= max);
	const atMin = $derived(value <= min);

	function step(by: number) {
		const next = Math.min(max, Math.max(min, value + by));
		if (next !== value) value = next;
		draft = undefined;
		invalid = false;
	}

	function stop() {
		clearTimeout(delay);
		clearInterval(repeat);
		delay = repeat = undefined;
	}

	function press(by: number) {
		if (by < 0 && removing) return;
		pressed = true;
		step(by);
		stop();
		delay = setTimeout(() => {
			step(by);
			repeat = setInterval(() => step(by), EVERY);
		}, FIRST);
	}

	function click(by: number) {
		if (pressed) {
			pressed = false;
			return;
		}
		if (by < 0 && removing) onremove?.();
		else step(by);
	}

	function release() {
		stop();
	}

	function commit() {
		if (draft === undefined) return;
		const text = draft.trim();
		const number = Number(text);
		if (text === '' || !Number.isInteger(number) || number < min || number > max) {
			invalid = true;
			return;
		}
		value = number;
		draft = undefined;
		invalid = false;
	}

	$effect(() => {
		if (atMax || atMin) stop();
	});

	$effect(() => stop);
</script>

{#snippet minus()}
	<button
		type="button"
		aria-label={removing ? removeLabel : decreaseLabel}
		disabled={!removing && atMin}
		onpointerdown={() => press(-1)}
		onpointerup={release}
		onpointerleave={release}
		onpointercancel={release}
		onclick={() => click(-1)}
	>
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={removing ? TRASH : MINUS} /></svg>
	</button>
{/snippet}

{#snippet plus()}
	<button
		type="button"
		aria-label={increaseLabel}
		disabled={atMax}
		onpointerdown={() => press(1)}
		onpointerup={release}
		onpointerleave={release}
		onpointercancel={release}
		onclick={() => click(1)}
	>
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={PLUS} /></svg>
	</button>
{/snippet}

{#if name}<input type="hidden" {name} value={value} />{/if}
{#if field}
	<div class="t-field">
		<label class="t-label" for="{uid}-input">{label}</label>
		<div class="t-stepper t-stepper--field" class:is-error={invalid}>
			{@render minus()}
			<input
				id="{uid}-input"
				type="text"
				inputmode="numeric"
				value={draft ?? String(value)}
				aria-invalid={invalid}
				aria-describedby={rangeText && (invalid || atMax) ? `${uid}-help` : undefined}
				oninput={(event) => (draft = event.currentTarget.value)}
				onblur={commit}
			/>
			{@render plus()}
		</div>
		{#if rangeText && (invalid || atMax)}
			<div id="{uid}-help" class="t-help" class:t-help--error={invalid}>{rangeText}</div>
		{/if}
	</div>
{:else}
	<div class="t-stepper" class:t-stepper--small={small}>
		{@render minus()}
		<output aria-live="polite">{value}</output>
		{@render plus()}
	</div>
	{#if maxText}<span class="t-vh" aria-live="polite">{atMax ? maxText : ''}</span>{/if}
{/if}
