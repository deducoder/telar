<script lang="ts">
	import '../shared/hold.js';
	import type { HTMLImgAttributes } from 'svelte/elements';

	interface Props extends Omit<HTMLImgAttributes, 'class' | 'loading' | 'decoding' | 'alt' | 'src' | 'name'> {
		src?: string;
		alt: string;
		/** The proportion of the box, which holds its place while the image loads. */
		ratio?: '1x1' | '4x3' | '16x9' | '3x4';
		/** An image above the fold turns lazy loading off. */
		eager?: boolean;
		/** In a photo card, the name of what it shows: it goes in the place of a missing photo instead of the icon. */
		name?: string;
	}

	let { src, alt, ratio = '4x3', eager = false, name, ...rest }: Props = $props();

	const IMAGE = 'M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h560q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H200Zm0-80h560v-560H200v560Zm40-80h480L570-480 450-320l-90-120-120 160Zm-40 80v-560 560Z';

	let state = $state<'loading' | 'loaded' | 'failed'>('loading');

	$effect(() => {
		src;
		state = 'loading';
	});

	function check(node: HTMLImageElement) {
		if (node.complete && node.naturalWidth > 0) state = 'loaded';
	}
</script>

{#if !src || state === 'failed'}
	<span
		class="t-img t-img--{ratio} t-img--empty"
		class:t-img--failed={!!src}
		role={src ? 'img' : undefined}
		aria-label={src ? alt : undefined}
	>
		{#if name}
			<!-- The card says its name already: this one is only seen -->
			<span class="t-img-name" aria-hidden="true">{name}</span>
		{:else}
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={IMAGE} /></svg>
		{/if}
	</span>
{:else}
	<div class="t-imgwrap">
		{#if state === 'loading'}<span class="t-skel t-img--{ratio}"></span>{/if}
		<img
			class="t-img t-img--{ratio}"
			{src}
			{alt}
			loading={eager ? 'eager' : 'lazy'}
			decoding="async"
			use:check
			{...rest}
			onload={(event) => {
				state = 'loaded';
				rest.onload?.(event);
			}}
			onerror={(event) => {
				state = 'failed';
				rest.onerror?.(event);
			}}
		/>
	</div>
{/if}
