<script lang="ts">
	import type { Snippet } from 'svelte';

	/** A screen drawn at its real width and shrunk to fit the room it has, so a 1440 desktop and a 360 phone are drawn with their real columns, margins and gutters. */
	let { width, children }: { width: number; children: Snippet } = $props();
	let room = $state(0);
	let tall = $state(0);
	const scale = $derived(room > 0 && room < width ? room / width : 1);
</script>

<div class="room" bind:clientWidth={room} style:height="{tall * scale}px">
	<div class="scaled" bind:clientHeight={tall} style:width="{width}px" style:transform="scale({scale})">
		{@render children()}
	</div>
</div>

<style>
	.room {
		min-width: 0;
		overflow: hidden;
	}
	.scaled {
		transform-origin: top left;
	}
</style>
