<script lang="ts">
	import { flushSync, hydrate, onMount } from 'svelte';
	import SelectFixture from './SelectFixture.svelte';

	let place = $state<HTMLElement>();

	// What the server drew arrives here, a person chooses before the script does, and the piece takes it over
	onMount(() => {
		(window as unknown as { hydrated: unknown }).hydrated = async (body: string, given: string, chosen?: string, after?: object) => {
			place!.innerHTML = body;
			const pick = place!.querySelector<HTMLSelectElement>('#pick')!;
			if (chosen !== undefined) pick.value = chosen;
			hydrate(SelectFixture, { target: place!, props: { given } });
			flushSync();
			await new Promise((done) => setTimeout(done, 50));
			// The person goes on, and the product draws it in its other form
			if (after) {
				const now = place!.querySelector<HTMLSelectElement>('#pick')!;
				now.value = 'cash';
				now.dispatchEvent(new Event('change', { bubbles: true }));
				(window as unknown as { change: (next: object) => void }).change(after);
				await new Promise((done) => setTimeout(done, 50));
			}
			const said = (id: string) => place!.querySelector(`#${id}`)!.textContent;
			return { same: pick === place!.querySelector('#pick'), shown: place!.querySelector<HTMLSelectElement>('#pick')!.value, value: said('value'), heard: said('heard') };
		};
	});
</script>

<div bind:this={place}></div>
