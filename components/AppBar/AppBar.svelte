<script lang="ts">
	import type { Snippet } from 'svelte';
	import IconButton from '../IconButton/IconButton.svelte';

	const ARROW = 'm313-440 224 224-57 56-320-320 320-320 57 56-224 224h487v80H313Z';

	interface Props {
		/** The name of the screen: its `h1`. */
		title: string;
		/** One sentence under the title. */
		subtitle?: string;
		/** A screen opened from another one: the arrow back to `href`, a link read as `label`, which says where it leads. */
		back?: { href: string; label: string };
		/** What can be done in the screen: the buttons of the product, drawn as given at the end of the line. */
		actions?: Snippet;
	}

	let { title, subtitle, back, actions }: Props = $props();
</script>

<header class={['t-appbar', back && 't-appbar--back']}>
	{#if back || actions}
		<div class="t-appbar-row">
			{#if back}<div class="t-appbar-back"><IconButton label={back.label} href={back.href}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={ARROW} /></svg></IconButton></div>{/if}
			{#if actions}<div class="t-appbar-acts">{@render actions()}</div>{/if}
		</div>
	{/if}
	<div class="t-appbar-title">
		<h1>{title}</h1>
		{#if subtitle}<p>{subtitle}</p>{/if}
	</div>
</header>
