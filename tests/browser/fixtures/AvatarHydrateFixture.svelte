<script lang="ts">
	import { flushSync, hydrate, onMount } from 'svelte';
	import AvatarFixture from './AvatarFixture.svelte';

	let place = $state<HTMLElement>();

	// What the server drew arrives here, its photo loads or fails before the script does, and the piece takes it over
	onMount(() => {
		(window as unknown as { hydrated: unknown }).hydrated = async (body: string, given: string) => {
			place!.innerHTML = body;
			const photo = place!.querySelector('img')!;
			await new Promise<void>((done) => (photo.onload = photo.onerror = () => done()));
			photo.onload = photo.onerror = null;
			hydrate(AvatarFixture, { target: place!, props: { given } });
			flushSync();
			return photo === place!.querySelector('img');
		};
	});
</script>

<div bind:this={place}></div>
