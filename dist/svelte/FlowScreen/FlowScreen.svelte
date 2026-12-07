<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';

	interface Props {
		/**
		 * The line where the title starts, from the top of the screen: `high` is 112, `mid` 176 and `short` 240.
		 * It belongs to the screen, not to its variants: take the lowest one where the tallest variant still ends
		 * at least 80 above the main action.
		 */
		line?: 'high' | 'mid' | 'short';
		/** The title of the screen, written by the product: it starts on the line, in the letter of titles. Without it the screen draws no head. */
		title?: string;
		/** A short sentence of the product, 8 under the title and in gray; only with `title`. */
		subtitle?: string;
		/**
		 * A notice of the product, usually a `t-notice`, 8 under the title or under the subtitle; the fields follow 20 under it.
		 * Only with `title`: without it nothing of the notice is drawn.
		 */
		notice?: Snippet;
		/** Top left: go back. */
		back?: Snippet;
		/** Top right: help. */
		help?: Snippet;
		/** The content, anchored to the top and 20 under the head: the fields, or a state head (`t-statehead`) with its own title. */
		children: Snippet;
		/** The one main action, primary and full width; with two answers, the decision pair (`t-decide`) with both. */
		action: Snippet;
		/** A text action under the main one, like sign out. Its place is reserved when there is none. */
		textAction?: Snippet;
		/** The minimum foot. */
		foot?: Snippet;
	}

	let { line = 'high', title, subtitle, notice, back, help, children, action, textAction, foot }: Props = $props();

	// More than this much of the screen taken at the bottom is a keyboard, not a bar of the browser.
	const KEYBOARD = 150;

	let keyboard = $state(0);
	let scrolled = $state(false);
	let content = $state<HTMLElement>();
	let bottom = $state<HTMLElement>();

	$effect(() => {
		const viewport = window.visualViewport;
		if (!viewport) return;
		const read = () => {
			const covered = window.innerHeight - viewport.height - viewport.offsetTop;
			keyboard = covered > KEYBOARD ? Math.round(covered) : 0;
		};
		read();
		viewport.addEventListener('resize', read);
		viewport.addEventListener('scroll', read);
		return () => {
			viewport.removeEventListener('resize', read);
			viewport.removeEventListener('scroll', read);
		};
	});

	// The zone below takes the elevation when the content passes under it, and not before.
	$effect(() => {
		if (!content || !bottom) return;
		const main = bottom.querySelector<HTMLElement>('.t-btn--primary') ?? bottom;
		let frame = 0;
		const measure = () => {
			frame = 0;
			scrolled = content!.getBoundingClientRect().bottom > main.getBoundingClientRect().top;
		};
		const schedule = () => {
			if (!frame) frame = requestAnimationFrame(measure);
		};
		measure();
		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', schedule);
		const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(schedule);
		observer?.observe(content);
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', schedule);
			observer?.disconnect();
		};
	});
</script>

<div
	class={['t-flowscreen', keyboard > 0 && 'is-keyboard', scrolled && 'is-scrolled']}
	data-line={line === 'high' ? undefined : line}
>
	<div class="t-flow-top">
		<span>{#if back}{@render back()}{/if}</span>
		<span>{#if help}{@render help()}{/if}</span>
	</div>
	<div class="t-flow-content" bind:this={content}>{#if title}<div class="t-flow-head"><h1>{title}</h1>{#if subtitle}<p>{subtitle}</p>{/if}{#if notice}<div class="t-flow-notice">{@render notice()}</div>{/if}</div>{/if}{@render children()}</div>
	<div class="t-flow-bottom" bind:this={bottom}>
		{@render action()}
		{#if textAction}{@render textAction()}{:else}<span class="slot"></span>{/if}
		{#if foot}{@render foot()}{/if}
	</div>
</div>
