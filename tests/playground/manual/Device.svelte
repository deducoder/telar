<script lang="ts">
	import { untrack } from 'svelte';

	/**
	 * A screen of a device, at the size of the device: the page of a fixture in an iframe of `width` by `height`, drawn smaller by one
	 * factor (width and height together) when its column is narrower than the device, and never larger. The box takes the scaled height,
	 * so the proportion of the device is the same at any width: it is never stretched and never cropped.
	 */
	// `lazy` waits to load the screen until it is near the view: for a phone inside a page of components, which should not weigh on its first load
	let { fixture, screen, mode, title, width = 390, height = 844, lazy = false }: { fixture: string; screen: string; mode: 'light' | 'dark'; title: string; width?: number; height?: number; lazy?: boolean } = $props();
	let room = $state(0);
	const scale = $derived(room ? Math.min(1, room / width) : 1);
	// The screen is loaded once, in the theme of that moment. A change of theme is made inside it and does not load it again: a new
	// address adds a step to the history, and Safari scrolls the page to a screen that opens a sheet while it loads
	const address = untrack(() => `?fixture=${fixture}&screen=${screen}&theme=${mode}`);

	/** Draws the screen in the theme in use: now, and when it loads or mounts later than that. */
	function follow(frame: HTMLIFrameElement) {
		const theme = mode;
		let watch: MutationObserver | undefined;
		const draw = () => {
			watch?.disconnect();
			const page = frame.contentDocument?.documentElement;
			if (!page) return;
			const set = () => page.querySelector('.telar')?.setAttribute('data-theme', theme);
			set();
			// The fixture mounts after its document loads
			watch = new MutationObserver(set);
			watch.observe(page, { childList: true, subtree: true });
		};
		draw();
		frame.addEventListener('load', draw);
		return () => {
			watch?.disconnect();
			frame.removeEventListener('load', draw);
		};
	}
</script>

<div class="device" data-device={mode} style:max-width="{width}px" style:height="{height * scale}px" bind:clientWidth={room}>
	<iframe {title} src={address} loading={lazy ? 'lazy' : undefined} style:width="{width}px" style:height="{height}px" style:transform="scale({scale})" {@attach follow}></iframe>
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
