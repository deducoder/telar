<script lang="ts">
	import Layer from './Layer.svelte';

	interface Props {
		open?: boolean;
		/** What the palette is for a screen reader, and the name of its field. */
		label: string;
		/** What the empty field says. */
		placeholder: string;
		/** The name of the button that closes it. */
		closeLabel: string;
	}

	let { open = $bindable(false), label, placeholder, closeLabel }: Props = $props();

	const SEARCH = 'M784-120 532-372q-30 24-69 38t-83 14q-109 0-184.5-75.5T120-580q0-109 75.5-184.5T380-840q109 0 184.5 75.5T640-580q0 44-14 83t-38 69l252 252-56 56ZM380-400q75 0 127.5-52.5T560-580q0-75-52.5-127.5T380-760q-75 0-127.5 52.5T200-580q0 75 52.5 127.5T380-400Z';
	const CLOSE = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';

	let query = $state('');

	$effect(() => {
		if (open) query = '';
	});
</script>

<Layer bind:open {label} class="t-palette" motion="panel">
	<div class="t-palette-field">
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={SEARCH} /></svg>
		<input type="search" aria-label={label} autocomplete="off" autocapitalize="off" spellcheck="false" {placeholder} data-initial bind:value={query} />
		<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label={closeLabel} onclick={() => (open = false)}>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CLOSE} /></svg>
		</button>
	</div>
	<div class="t-palette-results"></div>
</Layer>
