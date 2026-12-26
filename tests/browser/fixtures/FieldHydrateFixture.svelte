<script lang="ts">
	import { hydrate, onMount, tick } from 'svelte';
	import FieldSentFixture from './FieldSentFixture.svelte';

	let place = $state<HTMLElement>();

	// What the server drew arrives here, someone writes in it, and the piece takes it over
	onMount(() => {
		(window as unknown as { hydrated: unknown }).hydrated = async (body: string, typed: string) => {
			place!.innerHTML = body;
			const [amount, kept] = place!.querySelectorAll('input');
			amount.value = typed;
			hydrate(FieldSentFixture, { target: place! });
			await tick();
			return { shown: [amount.value, kept.value], same: amount.isConnected, sent: [...new FormData(place!.querySelector('form')!)] };
		};
	});
</script>

<div bind:this={place}></div>
