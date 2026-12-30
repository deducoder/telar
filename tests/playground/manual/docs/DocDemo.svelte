<script lang="ts">
	import { untrack } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import type CodeBlock from '../../../../components/CodeBlock/CodeBlock.svelte';
	import { useTheme } from '../../theme.svelte';
	import { exampleOfDemo, htmlOf } from '../code';
	import type { LoadedDemo } from '../documents';
	import { stayInPlace } from '../place';
	import ExampleBar from './ExampleBar.svelte';
	import type Inset from './Inset.svelte';

	interface Props {
		id: string;
		/** What it draws: one example or, with a name and a sentence each, the states of one screen, chosen with the pills over the stage. */
		views: { id: string; demo: LoadedDemo; name?: string; text?: string }[];
		/** The section it is in, which names the window of a piece that is drawn open. */
		title: string;
		caption?: string;
		screen?: number;
		flush?: boolean;
		drawn?: number | [wide: number, narrow: number];
		/** The box of the example that a person tries, in a page that has one: it goes in the same, with only its Svelte to copy. */
		inset?: typeof Inset;
	}

	/** An example of a page of components: the pills of its states, its stage, its caption and, under it, the bar with its code. */
	let { id, views, title, caption, screen, flush, drawn, inset }: Props = $props();

	const theme = useTheme();
	// An address names a state as it names an example (`#demo-bottom-action-busy`): it opens in that one
	let chosen = $state(Math.max(0, untrack(() => views.findIndex((one) => location.hash === `#demo-${one.id}`))));
	const view = $derived(views[chosen]);
	const Demo = $derived(view.demo.component);
	// The address of the window of a drawn piece never changes, or it would load again: what it draws next goes in the `data-` of the iframe
	const opensAt = untrack(() => `?drawn=${view.demo.file}&theme=${theme.mode}`);
	let frame = $state<HTMLIFrameElement>();
	const narrow = new MediaQuery('max-width: 719px');
	let sources = $state<Record<string, string>>({});
	const source = $derived(sources[view.id]);
	const file = $derived(`${view.id.replace(/(^|-)(\w)/g, (_, __, letter: string) => letter.toUpperCase())}.svelte`);
	const example = $derived(source === undefined ? undefined : exampleOfDemo(source, file));
	let open = $state(false);
	// Each time it is reset the example is born again, as the page opened it: what was chosen, written, removed and opened goes back
	let turn = $state(0);
	const heights = $derived(drawn === undefined ? undefined : [drawn].flat());
	const covered = $derived(screen !== undefined || drawn !== undefined);
	/** The file of the example is asked for as the pointer or the focus comes to Copiar, so it is here by the time it is pressed. */
	const load = async () => {
		const { id, demo } = view;
		return (sources[id] ??= await demo.source());
	};

	/** The Svelte of the example, or the promise of it when it is copied before its file is here. */
	const text = () => (source === undefined ? load().then((ready) => exampleOfDemo(ready, file).svelte) : exampleOfDemo(source, file).svelte);
	let tab = $state<'svelte' | 'html'>('svelte');
	let html = $state<string>();
	let stage = $state<HTMLElement>();

	// What draws the code comes the first time it is opened: a page opens with it closed
	let Code = $state.raw<typeof CodeBlock>();
	$effect(() => {
		if (!open) return;
		void load();
		void import('../../../../components/CodeBlock/CodeBlock.svelte').then((one) => (Code = one.default));
	});

	const read = () => {
		const from = drawn === undefined ? stage : frame?.contentDocument?.querySelector('[data-drawn]');
		if (open && from) html = htmlOf(from);
	};
	/** A pill cut by the edge of its row comes whole into view as it is chosen. */
	function choose(index: number, pill: HTMLElement) {
		chosen = index;
		pill.scrollIntoView({ block: 'nearest', inline: 'nearest' });
	}
	/** The window of a drawn piece says it has it open. */
	const whenDrawn = (node: HTMLElement) => {
		node.addEventListener('drawn', read);
		return () => node.removeEventListener('drawn', read);
	};
	// The HTML is what the example draws: read again when it is born again, and once the window of a drawn piece has it open
	$effect(() => {
		void [turn, view];
		read();
	});
</script>

{#snippet note()}<span class="t-help" data-caption>{caption}</span>{/snippet}

<div class="demo" id="demo-{id}" data-demo={id}>
	{#if views.length > 1}
		<div class="states" data-states>
			<div class="t-pills--scroll" role="group" aria-label="Estado de {title}">
				{#each views as one, index (one.id)}
					<button type="button" class="t-pill" id="demo-{one.id}" aria-pressed={index === chosen} onclick={(event) => choose(index, event.currentTarget)}>{one.name}</button>
				{/each}
			</div>
			<p class="t-help" role="status"><span>{@html view.text}</span></p>
		</div>
	{/if}
	{#if inset && !covered && !flush}
		{@const Box = inset}
		<Box>{#key turn}<Demo />{/key}</Box>
	{:else}
		<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (it only keeps the links of the example from leaving the page; the keys of a link reach it as a click) -->
		<div class="stage" class:screen={screen !== undefined} class:flush class:drawn={drawn !== undefined} style:height={screen === undefined ? undefined : `${screen}px`} data-stage bind:this={stage} onclick={stayInPlace}>
			{#if heights}
				<!-- Its window is as tall as the board says and as wide as the box: nothing of a phone is drawn around it -->
				<iframe bind:this={frame} src={opensAt} title="Ejemplo de {title}" loading="lazy" style:--wide="{heights[0]}px" style:--narrow="{heights.at(-1)}px" data-file={view.demo.file} data-turn={turn} data-mode={theme.mode} {@attach whenDrawn}></iframe>
			{:else}
				{#key `${view.id} ${turn}`}<Demo />{/key}
			{/if}
			{#if caption && !covered}{@render note()}{/if}
		</div>
	{/if}
	<!-- A drawn screen cuts and covers what is in it: its caption goes under it -->
	{#if caption && covered}{@render note()}{/if}
	<ExampleBar bind:open {text} onnear={load} onreset={() => turn++}>
		{#if example && Code}
			<Code bind:tab svelte={example.svelte} html={example.scripted && !inset ? html : undefined} file={example.file} kind={example.kind} label="Código de {example.file}" copyLabel={inset ? undefined : 'Copiar código'} copiedLabel="Copiado" compact={narrow.current} />
		{/if}
	</ExampleBar>
</div>

<style>
	/* Only the arrangement of Telar pieces: the frame of the example, its stage and its bar */
	.demo {
		border: 1px solid var(--line);
		border-radius: var(--radius-block);
		overflow: hidden;
		margin-top: 8px;
	}
	/* What an example layers (a menu, a sheet, a raised row) stays inside it: the bars of the manual are above every example.
	   While a layer is open, its exit included, the box lets it go above the whole page and the bars, as in a product */
	.demo:not(:has(:global([aria-modal='true']), :global(.t-menu-wrap:not(.is-closed)))) {
		isolation: isolate;
	}
	/* A menu hangs from its button past the edge of its example: while it is open, neither the box nor the stage cuts it */
	.demo:has(:global(.t-menu-wrap:not(.is-closed))),
	.demo:has(:global(.t-menu-wrap:not(.is-closed))) .stage {
		overflow: visible;
	}
	/* The box cuts what goes out of it, so its ring goes inside */
	.stage:focus-visible {
		outline-offset: -2px;
	}
	.stage {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: 16px;
		padding: 40px 48px;
		/* An example wider than its box slides sideways inside it, never the page */
		overflow-x: auto;
	}
	/* A layer that covers its screen is drawn over a box that contains it: the veil and the sheet fill the box, not the page */
	.stage.screen {
		position: relative;
		overflow: hidden;
		transform: translateZ(0);
		padding: 0;
		background: var(--surface);
	}
	.stage.screen > :global(*) {
		max-width: none;
		width: auto;
		align-self: stretch;
	}
	/* A screen keeps itself centred on a wide page, and that margin would draw it at the width of its content here */
	/* It is also as tall as its box, not as the window */
	.stage.screen > :global(.t-screen) {
		margin: 0;
		min-height: 100%;
	}
	/* The screen of a bottom action has no width of its own to show: it takes the whole box, however wide */
	.stage :global(.t-screen:has(> .t-actionbar)) {
		max-width: none;
	}
	/* Centred while it fits; wider than its box, it starts at its left edge so a slide reaches all of it.
	   The veil and the panel of an open layer are not part of that row: they take their own size, as in a product */
	.stage > :global(:not(:where(.t-veil, [aria-modal='true']))) {
		max-width: 560px;
		width: 100%;
		align-self: safe center;
	}
	/* A piece drawn open: its window takes the whole box */
	.stage.drawn {
		padding: 0;
		container-type: inline-size;
	}
	.stage.drawn > iframe {
		display: block;
		max-width: none;
		height: var(--narrow);
		border: 0;
	}
	@container (min-width: 761px) {
		.stage.drawn > iframe {
			height: var(--wide);
		}
	}
	/* The states of a screen: their pills and the sentence of the chosen one, over the stage */
	.states {
		padding: 12px 16px;
		border-bottom: 1px solid var(--line);
	}
	.states > p {
		margin: 8px 0 0;
	}
	/* An example that draws its own screen, frame included: the box of the manual is the screen, which fills it with no frame of its own.
	   The example keeps its frame in its code and on its screen of its own */
	.stage.flush {
		padding: 0;
		gap: 0;
	}
	.stage.flush > :global(:not([data-caption])) {
		max-width: none;
		width: auto;
		margin: 0;
		align-self: stretch;
		border: 0;
		border-radius: 0;
		box-shadow: none;
	}
	/* A strip from edge to edge at the foot of what reaches the edges: a frame the example draws itself, or a drawn screen */
	.stage.flush > [data-caption],
	.demo > [data-caption] {
		max-width: none;
		align-self: stretch;
		padding: 12px 16px;
		border-top: 1px solid var(--line);
	}
	@media (max-width: 719px) {
		.stage {
			padding: 24px 16px;
		}
	}
</style>
