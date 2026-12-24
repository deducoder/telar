<script lang="ts">
	import '../shared/hold.js';
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { deprecated } from '../shared/deprecated';

	interface Props extends Omit<HTMLInputAttributes, 'value' | 'type' | 'class'> {
		value?: string;
		/** Label of the button while the password is hidden. */
		showLabel: string;
		/** Label of the button while the password is visible. */
		hideLabel: string;
		/** What is wrong, said by the product. It shows after leaving the field or on submit. */
		error?: string;
		/** The product sets it when the form is sent, so the error shows even if the field was never left. */
		submitted?: boolean;
	}

	let {
		value = $bindable(''),
		showLabel,
		hideLabel,
		error = '',
		submitted = false,
		...rest
	}: Props = $props();

	deprecated({ component: 'PasswordField', name: 'PasswordField', replacement: 'Field', removedIn: '0.16.0' });

	const uid = $props.id();
	const EYE =
		'M607.5-372.5Q660-425 660-500t-52.5-127.5Q555-680 480-680t-127.5 52.5Q300-575 300-500t52.5 127.5Q405-320 480-320t127.5-52.5Zm-204-51Q372-455 372-500t31.5-76.5Q435-608 480-608t76.5 31.5Q588-545 588-500t-31.5 76.5Q525-392 480-392t-76.5-31.5ZM214-281.5Q94-363 40-500q54-137 174-218.5T480-800q146 0 266 81.5T920-500q-54 137-174 218.5T480-200q-146 0-266-81.5ZM480-500Zm207.5 160.5Q782-399 832-500q-50-101-144.5-160.5T480-720q-113 0-207.5 59.5T128-500q50 101 144.5 160.5T480-280q113 0 207.5-59.5Z';
	const EYE_OFF =
		'm644-428-58-58q9-47-27-88t-93-32l-58-58q17-8 34.5-12t37.5-4q75 0 127.5 52.5T660-500q0 20-4 37.5T644-428Zm128 126-58-56q38-29 67.5-63.5T832-500q-50-101-143.5-160.5T480-720q-29 0-57 4t-55 12l-62-62q41-17 84-25.5t90-8.5q151 0 269 83.5T920-500q-23 59-60.5 109.5T772-302Zm20 246L624-222q-35 11-70.5 16.5T480-200q-151 0-269-83.5T40-500q21-53 53-98.5t73-81.5L56-792l56-56 736 736-56 56ZM222-624q-29 26-53 57t-41 67q50 101 143.5 160.5T480-280q20 0 39-2.5t39-5.5l-36-38q-11 3-21 4.5t-21 1.5q-75 0-127.5-52.5T300-500q0-11 1.5-21t4.5-21l-84-82Zm319 93Zm-151 75Z';

	const CANCEL =
		'm336-280 144-144 144 144 56-56-144-144 144-144-56-56-144 144-144-144-56 56 144 144-144 144 56 56ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z';

	let visible = $state(false);
	let touched = $state(false);

	const shown = $derived(!!error && (touched || submitted));

	function toggle(e: MouseEvent) {
		const button = e.currentTarget as HTMLButtonElement;
		const field = button.previousElementSibling as HTMLInputElement;
		const start = field.selectionStart;
		const end = field.selectionEnd;
		visible = !visible;
		button.focus();
		queueMicrotask(() => {
			if (start !== null && end !== null) field.setSelectionRange(start, end);
		});
	}
</script>

<div class="t-affix t-affix--end">
	<input
		bind:value
		class="t-input"
		class:is-error={shown}
		type={visible ? 'text' : 'password'}
		aria-invalid={shown ? 'true' : undefined}
		{...rest}
		onblur={(e) => {
			touched = true;
			rest.onblur?.(e);
		}}
		aria-describedby={[shown && `${uid}-error`, rest['aria-describedby']].filter(Boolean).join(' ') || undefined}
	/>
	<button
		type="button"
		class="t-fieldbtn"
		aria-label={visible ? hideLabel : showLabel}
		aria-pressed={visible}
		onclick={toggle}
	>
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"
			><path d={visible ? EYE_OFF : EYE} /></svg
		>
	</button>
</div>
{#if shown}
	<span class="t-help t-help--error" id="{uid}-error">
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"
			><path
				d={CANCEL}
			/></svg
		>{error}
	</span>
{/if}
