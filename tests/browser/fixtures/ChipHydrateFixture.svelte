<script lang="ts">
	import { flushSync, hydrate, onMount } from 'svelte';
	import ChipGroupFixture from './ChipGroupFixture.svelte';

	let place = $state<HTMLElement>();

	// What the server drew arrives here, and the pieces take it over: whether each chip is still the one that was drawn
	onMount(() => {
		(window as unknown as { hydrated: unknown }).hydrated = (body: string, props: Record<string, string>) => {
			place!.innerHTML = body;
			const drawn = [...place!.querySelectorAll('.t-chip')];
			hydrate(ChipGroupFixture, { target: place!, props });
			flushSync();
			return drawn.map((one, at) => one === place!.querySelectorAll('.t-chip')[at]);
		};
	});
</script>

<div bind:this={place}></div>
