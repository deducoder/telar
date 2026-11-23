<script lang="ts">
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';

	interface Props extends Omit<HTMLButtonAttributes, 'class' | 'type' | 'hidden' | 'children'> {
		label: string;
		/** Makes it a link (`<a>`) with the same look and folding, to open another screen without script. */
		href?: HTMLAnchorAttributes['href'];
		target?: HTMLAnchorAttributes['target'];
		/** The path of the icon, from the iconography of the tokens. */
		icon: string;
		/** Not drawn while the summary bar is visible. */
		hidden?: boolean;
		/** Sit 16 above the tab bar. */
		withTabBar?: boolean;
		/** The container that scrolls the content; the window when it is not given. */
		scroller?: HTMLElement;
	}

	let { label, icon, hidden = false, withTabBar = false, scroller, href, target, ...rest }: Props = $props();

	const FOLD_AFTER = 24;
	let folded = $state(false);

	$effect(() => {
		const el: HTMLElement | Window = scroller ?? window;
		const top = () => (scroller ? scroller.scrollTop : window.scrollY);
		let last = top();
		const onscroll = () => {
			const y = top();
			if (y <= 0 || y < last) folded = false;
			else if (y > last && y > FOLD_AFTER) folded = true;
			last = y;
		};
		el.addEventListener('scroll', onscroll, { passive: true });
		return () => el.removeEventListener('scroll', onscroll);
	});
</script>

{#snippet face()}
	<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={icon} /></svg>
	<span class="lbl">{label}</span>
{/snippet}

{#if !hidden}
	<div class="t-fab-wrap" class:t-fab-wrap--tabs={withTabBar}>
		{#if href !== undefined}
			<a
				class="t-btn t-btn--primary t-btn--icon t-fab"
				class:is-collapsed={folded}
				aria-label={label}
				{href}
				{target}
				rel={target === '_blank' ? 'noopener noreferrer' : undefined}
				{...rest as HTMLAnchorAttributes}
			>
				{@render face()}
			</a>
		{:else}
			<button
				type="button"
				class="t-btn t-btn--primary t-btn--icon t-fab"
				class:is-collapsed={folded}
				aria-label={label}
				{...rest}
			>
				{@render face()}
			</button>
		{/if}
	</div>
{/if}
