<script lang="ts">
	import '../shared/hold.js';

	interface Props {
		/** What it says: one or two words. One that does not fit is cut. */
		label: string;
		/** Whether the filter is on. Bindable. */
		pressed?: boolean;
		/** It is seen but not touched. */
		disabled?: boolean;
	}

	let { label, pressed = $bindable(), disabled = false }: Props = $props();

	const CHECK = 'M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z';
</script>

<button type="button" class="t-pill t-chip" aria-pressed={!!pressed} {disabled} onclick={() => (pressed = !pressed)}>
	<span class="t-chip-mark"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CHECK} /></svg></span>
	<span class="t-chip-label">{label}</span>
</button>
