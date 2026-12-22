<script lang="ts">
	import type { Snippet } from 'svelte';
	import Theme from '../../components/Theme/Theme.svelte';
	import { icons } from './icons';
	import { playgroundTheme, THEME_KEY } from './theme.svelte';

	interface Props {
		eyebrow: string;
		title: string;
		/** A page inside the playground shows an arrow back to the root, the start of the manual. */
		back?: boolean;
		children: Snippet<[mode: 'light' | 'dark', view: 'light' | 'dark' | undefined]>;
	}

	let { eyebrow, title, back = false, children }: Props = $props();

	const theme = playgroundTheme();
</script>

{#snippet icon(path: string)}
	<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={path} /></svg>
{/snippet}

<Theme storageKey={THEME_KEY} bind:choice={theme.choice} {...theme.attrs}>
	<div class="page">
		<header>
			{#if back}
				<a class="t-iconbtn back" href="./" aria-label="Back">{@render icon(icons.back)}</a>
			{/if}
			<div>
				<small>{eyebrow}</small>
				{#if back}<h1 class="inner">{title}</h1>{:else}<h1>{title}</h1>{/if}
			</div>
			<button type="button" class="t-iconbtn mode" aria-label={theme.mode === 'dark' ? 'Switch to light' : 'Switch to dark'} onclick={(event) => theme.toggle(event.currentTarget)}>
				{@render icon(theme.mode === 'dark' ? icons.sun : icons.moon)}
			</button>
		</header>
		{@render children(theme.mode, theme.view)}
	</div>
</Theme>

<style>
	/* Only the arrangement of Telar pieces: the page and its head */
	:global(html),
	:global(body) {
		margin: 0;
	}
	:global(.telar) {
		min-height: 100dvh;
	}
	.page {
		display: flex;
		flex-direction: column;
		gap: 20px;
		padding: calc(16px + env(safe-area-inset-top, 0px)) calc(16px + env(safe-area-inset-right, 0px)) calc(24px + env(safe-area-inset-bottom, 0px)) calc(16px + env(safe-area-inset-left, 0px));
	}
	header {
		display: flex;
		align-items: center;
		gap: 8px;
		min-height: 48px;
	}
	header > div {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}
	.back {
		margin-left: -8px;
	}
	.mode {
		margin-right: -8px;
	}
	h1 {
		margin: 0;
		font: 400 32px/40px var(--font-title);
	}
	h1.inner {
		font: 400 22px/28px var(--font-title);
	}
	small {
		font: 400 13px/18px var(--font-text);
		color: var(--text-muted);
	}
</style>
