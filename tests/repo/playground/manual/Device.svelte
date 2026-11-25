<script lang="ts">
	/**
	 * A screen of a device, at the size of the device: the page of a fixture in an iframe of `width` by `height`, drawn smaller by one
	 * factor (width and height together) when its column is narrower than the device, and never larger. The box takes the scaled height,
	 * so the proportion of the device is the same at any width: it is never stretched and never cropped.
	 */
	let { fixture, screen, mode, title, width = 390, height = 844 }: { fixture: string; screen: string; mode: 'light' | 'dark'; title: string; width?: number; height?: number } = $props();
	let room = $state(0);
	const scale = $derived(room ? Math.min(1, room / width) : 1);
</script>

<div class="device" data-device={mode} style:max-width="{width}px" style:height="{height * scale}px" bind:clientWidth={room}>
	<iframe {title} src="?fixture={fixture}&screen={screen}&theme={mode}" style:width="{width}px" style:height="{height}px" style:transform="scale({scale})"></iframe>
</div>

<style>
	.device {
		position: relative;
		width: 100%;
		overflow: hidden;
		outline: 1px solid var(--line);
		outline-offset: -1px;
		border-radius: var(--radius-card);
		background: var(--surface);
	}
	iframe {
		display: block;
		border: 0;
		transform-origin: 0 0;
	}
</style>
