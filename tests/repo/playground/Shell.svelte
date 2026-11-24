<script lang="ts">
	import type { Snippet } from 'svelte';
	import Theme from '../../../components/Theme.svelte';
	import { icons } from './icons';

	interface Props {
		eyebrow: string;
		title: string;
		/** A page inside the playground shows an arrow back to the home. */
		back?: boolean;
		children: Snippet<[mode: 'light' | 'dark']>;
	}

	let { eyebrow, title, back = false, children }: Props = $props();

	// The address can ask for a mode (the links of the pages carry it); without it the first time follows the system, and once it is chosen it is kept on this device
	const asked = new URLSearchParams(location.search).get('theme');
	let choice = $state<'light' | 'dark' | undefined>(asked === 'light' || asked === 'dark' ? asked : undefined);
	let system = $state(false);
	$effect(() => {
		const media = matchMedia('(prefers-color-scheme: dark)');
		system = media.matches;
		const change = () => (system = media.matches);
		media.addEventListener('change', change);
		return () => media.removeEventListener('change', change);
	});
	const mode = $derived(choice ?? (system ? 'dark' : 'light'));
</script>

{#snippet icon(path: string)}
	<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={path} /></svg>
{/snippet}

<Theme storageKey="telar-playground-theme" bind:choice>
	<div class="page">
		<header>
			{#if back}
				<a class="t-iconbtn back" href="./" aria-label="Regresar">{@render icon(icons.back)}</a>
			{/if}
			<div>
				<small>{eyebrow}</small>
				{#if back}<h1 class="inner">{title}</h1>{:else}<h1>{title}</h1>{/if}
			</div>
			<button type="button" class="t-iconbtn mode" aria-label={mode === 'dark' ? 'Cambiar a claro' : 'Cambiar a oscuro'} onclick={() => (choice = mode === 'dark' ? 'light' : 'dark')}>
				{@render icon(mode === 'dark' ? icons.sun : icons.moon)}
			</button>
		</header>
		{@render children(mode)}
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
