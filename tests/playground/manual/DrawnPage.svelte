<script lang="ts">
	import { flushSync, onMount, tick, type Component } from 'svelte';
	import { focusable } from '../../../components/shared/focusable';
	import { hand, type DrawnWindow, type Props } from './attempt';
	import { demoOf } from './documents';
	import { stayInPlace } from './place';

	/**
	 * The window of an example that is drawn open in its box (`DocDemo`). A sheet, a dialog or a menu measures the window, holds its page
	 * still and takes the focus: here all of that happens in this window and never in the page of the manual around it. What it draws, its
	 * mode and each time it starts again come from the `data-` of its iframe, so a change never loads the window again.
	 */
	let { file, theme }: { file: string; theme: 'light' | 'dark' } = $props();

	const frame = window.frameElement as DrawnWindow | null;
	const asked = () => ({ file: frame?.dataset.file ?? file, turn: frame?.dataset.turn ?? '0', mode: frame?.dataset.mode ?? theme });

	let root = $state<HTMLElement>();
	let mode = $state(asked().mode);
	let shown = $state<{ key: string; Example: Component<any> }>();
	// What the controls of an example that a person tries give it
	const live = $state<Props>({});
	let had: Props = {};
	function take() {
		const now = frame?.given ?? {};
		hand(live, had, now);
		had = now;
	}
	// While the example opens nothing moves, takes the focus or scrolls: a person is reading the page around it
	let opening = $state(true);
	let latest = '';
	const { scrollIntoView } = Element.prototype;

	async function draw() {
		const { file, turn } = asked();
		const key = `${file} ${turn}`;
		if (key === latest) return;
		latest = key;
		const demo = await demoOf(file);
		if (latest !== key || !demo) return;
		flushSync(() => (opening = true));
		// What was drawn goes away whole first, a dialog over its sheet and a notice too: the button that opens the next example is its own
		flushSync(() => (shown = undefined));
		for (let wait = 0; wait < 100 && root!.firstElementChild!.childElementCount; wait++) await new Promise((done) => setTimeout(done, 10));
		if (latest !== key) return;
		// A piece brings its first field into view, and Safari moves the page around this window to show it
		Element.prototype.scrollIntoView = () => {};
		take();
		flushSync(() => (shown = { key, Example: demo.component }));
		await tick();
		press();
		// The last thing a piece does to open is take the focus, a moment after it is drawn
		await new Promise((done) => setTimeout(done, 100));
		if (latest !== key) return;
		Element.prototype.scrollIntoView = scrollIntoView;
		opening = false;
		await tick();
		frame?.dispatchEvent(new Event('drawn'));
	}

	/** Opens the piece as a person does, with the button of the example, so its code is the one of a product. An example that starts open is left as it is. */
	function press() {
		if (root!.querySelector('[aria-modal="true"], [aria-haspopup][aria-expanded="true"]')) return;
		(root!.querySelector<HTMLElement>('[aria-haspopup]') ?? root!.querySelector<HTMLElement>('button'))?.click();
	}

	onMount(() => {
		void draw();
		if (!frame) return;
		const watch = new MutationObserver(() => {
			mode = asked().mode;
			void draw();
		});
		watch.observe(frame, { attributes: true, attributeFilter: ['data-file', 'data-turn', 'data-mode'] });
		// The open piece changes as it is; the one that is drawn again takes them as it is born
		const given = () => shown?.key === `${asked().file} ${asked().turn}` && take();
		frame.addEventListener('given', given);
		return () => {
			watch.disconnect();
			frame.removeEventListener('given', given);
		};
	});

	$effect(() => {
		document.documentElement.style.colorScheme = mode;
		document.documentElement.style.backgroundColor = getComputedStyle(root!).backgroundColor;
	});

	/** An open layer keeps Tab going round in it. From its ends it leaves this window here, or the keyboard would not get past the example. */
	function leave(event: KeyboardEvent) {
		const layer = event.key === 'Tab' && [...root!.querySelectorAll('[aria-modal="true"]')].pop();
		if (!layer) return;
		const all = focusable(layer);
		if (document.activeElement === (event.shiftKey ? all[0] : all[all.length - 1])) event.stopPropagation();
	}

	// The form of an example has no server to go to: sent, this window stays. Heard on its way in, because a sheet keeps to itself the sending of a button with `formaction`
	const stay = (event: SubmitEvent) => event.preventDefault();

	// An open layer cancels a finger that has nothing to scroll in it, to keep its page still. The page here is the one of the manual, which goes on
	const goOn = (event: TouchEvent) => event.stopPropagation();
</script>

<svelte:window onkeydowncapture={leave} onsubmitcapture={stay} />
<svelte:body ontouchmove={goOn} />

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (it only keeps the links of the example from leaving the window) -->
<div class="telar" class:opening data-theme={mode} inert={opening} bind:this={root} onclick={stayInPlace}>
	<div class="behind" data-drawn={shown?.key}>
		{#if shown}{#key shown.key}<shown.Example {...live} />{/key}{/if}
	</div>
</div>

<style>
	:global(html),
	:global(body) {
		margin: 0;
	}
	.telar {
		min-height: 100dvh;
		font: 400 16px/24px var(--font-text);
	}
	/* What is behind the open piece sits as in the stage of any other example. A toast floats over it, as wide as its words */
	.behind {
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		gap: 16px;
		min-height: 100dvh;
		padding: 40px 48px;
	}
	.behind > :global(:not(:where(.t-veil, .t-toast, [aria-modal='true']))) {
		max-width: 560px;
		width: 100%;
		align-self: safe center;
	}
	/* The button that opens it is as wide as its words, in the middle */
	.behind > :global(.t-btn:not(.t-btn--block)) {
		width: auto;
	}
	.opening {
		--motion-fast: 0ms;
		--motion-base: 0ms;
		--motion-slide: 0ms;
		--motion-exit: 0ms;
	}
	@media (max-width: 719px) {
		.behind {
			padding: 24px 16px;
		}
	}
</style>
