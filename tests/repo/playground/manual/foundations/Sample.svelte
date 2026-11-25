<script lang="ts">
	import { MediaQuery } from 'svelte/reactivity';
	import { phoneMax, sample, tokens, type TextStyle } from './foundations';

	/** A text set in a style of the scale, at the size of the phone when the page is as narrow as one. */
	let { style, text }: { style: TextStyle; text: string } = $props();
	const phone = new MediaQuery(`max-width: ${phoneMax(tokens)}`);
	const css = $derived(
		Object.entries(sample(style, phone.current))
			.map(([name, value]) => `${name}:${value}`)
			.join(';')
	);
</script>

<span class="sample" data-style={style.name} style={css}>{text}</span>

<style>
	.sample {
		display: block;
		overflow-wrap: anywhere;
	}
</style>
