<script lang="ts">
	import { flushSync, hydrate, onMount } from 'svelte';
	import Own from '../../../components/Popover/tests/Own.test.svelte';

	let place = $state<HTMLElement>();

	// What the server drew arrives here and the piece takes it over
	onMount(() => {
		(window as unknown as { hydrated: unknown }).hydrated = (body: string, props: object) => {
			place!.innerHTML = body;
			const button = place!.querySelector('button');
			hydrate(Own, { target: place!, props });
			flushSync();
			return button === place!.querySelector('button');
		};
	});
</script>

<div class="telar" data-theme="light" style="padding:80px 200px" bind:this={place}></div>
