<script lang="ts">
	import { flushSync, hydrate, onMount } from 'svelte';
	import SelectFixture from './SelectFixture.svelte';

	let place = $state<HTMLElement>();

	// What the server drew arrives here, a person chooses before the script does, and the piece takes it over
	onMount(() => {
		let pick: HTMLSelectElement;
		const now = () => place!.querySelector<HTMLSelectElement>('#pick')!;
		const said = (id: string) => place!.querySelector(`#${id}`)!.textContent;
		Object.assign(window, {
			hydrated(body: string, given: string, chosen?: string) {
				place!.innerHTML = body;
				pick = now();
				if (chosen !== undefined) pick.value = chosen;
				hydrate(SelectFixture, { target: place!, props: { given } });
				flushSync();
			},
			/** The person goes on, and the product draws it in its other form. */
			goesOn(after: object) {
				now().value = 'cash';
				now().dispatchEvent(new Event('change', { bubbles: true }));
				(window as unknown as { change: (next: object) => void }).change(after);
			},
			says: () => ({ same: pick === now(), shown: now().value, value: said('value'), heard: said('heard') })
		});
	});
</script>

<div bind:this={place}></div>
