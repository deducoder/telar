<script lang="ts">
	import { untrack } from 'svelte';
	import Slider from '../../../components/Slider/Slider.svelte';

	/** `given` is what the product passes to `Slider`, as JSON; `unit` makes a `valueText` with it, and `wide` is the room it has. */
	let { theme = 'light', given = '{}', unit = '', wide = '328' }: { theme?: string; given?: string; unit?: string; wide?: string } = $props();
	let props = $state<any>(untrack(() => ({ label: 'Distancia', ...(unit ? { valueText: (value: unknown) => `${value} ${unit}` } : {}), ...JSON.parse(given) })));
	/** What the product heard, and what the form was sent with, each time. */
	let heard = $state<unknown[]>([]);
	let sent = $state<string[]>([]);
	/** The product changes what it passes: `change({ value: 5 })`. */
	$effect(() => {
		Object.assign(window, { change: (next: object) => Object.assign(props, next) });
	});
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px;box-sizing:border-box">
	<form
		method="post"
		style="width:{wide}px;max-width:100%"
		onsubmit={(event) => {
			event.preventDefault();
			sent.push(JSON.stringify([...new FormData(event.currentTarget)]));
		}}
	>
		<button type="button" id="before">Antes</button>
		<div id="room">
			{#if props.range}
				<Slider {...props} bind:start={props.start} bind:end={props.end} onchange={(...said: unknown[]) => heard.push(said)} />
			{:else}
				<Slider {...props} bind:value={props.value} onchange={(value: unknown) => heard.push(value)} />
			{/if}
		</div>
		<button type="submit" id="send">Enviar</button>
		<button type="reset" id="reset">Empezar de nuevo</button>
	</form>
	<output id="value">{JSON.stringify(props.range ? [props.start, props.end] : props.value)}</output>
	<output id="heard">{JSON.stringify(heard)}</output>
	<output id="sent">{sent.join(' ')}</output>
</div>
