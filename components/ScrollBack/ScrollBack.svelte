<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';

	interface Props {
		/** The element whose leaving the screen brings the button: the back of the page or its big title. */
		target?: HTMLElement;
		backLabel: string;
		/** The short title of a long list with filters or search. With it the float is a header; without it, only the button. */
		title?: string;
		/** Actions at the end of the floating header. */
		end?: Snippet;
		onback?: () => void;
	}

	let { target, backLabel, title, end, onback }: Props = $props();

	const BACK = 'm313-440 224 224-57 56-320-320 320-320 57 56-224 224h487v80H313Z';

	let on = $state(false);

	$effect(() => {
		if (!target) return;
		const observer = new IntersectionObserver(([entry]) => (on = !entry.isIntersecting));
		observer.observe(target);
		return () => observer.disconnect();
	});

	const hidden = $derived(on ? {} : { inert: true });
</script>

{#if title}
	<div class="t-header t-header--float t-float-in" class:is-on={on} {...hidden}>
		<div class="row">
			<button type="button" class="t-iconbtn" aria-label={backLabel} onclick={() => onback?.()}>
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={BACK} /></svg>
			</button>
			<span class="ttl">{title}</span>
		</div>
		{@render end?.()}
	</div>
{:else}
	<button
		type="button"
		class="t-iconbtn t-iconbtn--float t-float-in"
		class:is-on={on}
		aria-label={backLabel}
		onclick={() => onback?.()}
		{...hidden}
	>
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={BACK} /></svg>
	</button>
{/if}
