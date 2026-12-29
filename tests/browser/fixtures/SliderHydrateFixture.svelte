<script lang="ts">
	import { flushSync, hydrate, onMount } from 'svelte';
	import SliderFixture from './SliderFixture.svelte';

	let place = $state<HTMLElement>();

	// What the server drew arrives here, a person moves its circles before the script does, and the piece takes it over
	onMount(() => {
		(window as unknown as { hydrated: unknown }).hydrated = async (body: string, props: Record<string, string>, moved: string[]) => {
			place!.innerHTML = body;
			const drawn = [...place!.querySelectorAll<HTMLInputElement>('input[type=range]')];
			moved.forEach((value, at) => (drawn[at].value = value));
			hydrate(SliderFixture, { target: place!, props });
			flushSync();
			await Promise.all(place!.getAnimations({ subtree: true }).map((one) => one.finished));
			const said = (id: string) => JSON.parse(place!.querySelector(`#${id}`)!.textContent!);
			return {
				same: [...place!.querySelectorAll('input[type=range]')].every((one, at) => one === drawn[at]),
				shown: place!.querySelector('.t-slider-value')!.textContent,
				value: said('value'),
				heard: said('heard'),
				sent: [...new FormData(place!.querySelector('form')!)]
			};
		};
	});
</script>

<div bind:this={place}></div>
