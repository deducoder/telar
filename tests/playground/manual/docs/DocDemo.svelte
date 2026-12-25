<script lang="ts">
	import { untrack } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import CodeBlock from '../../../../components/CodeBlock/CodeBlock.svelte';
	import { copyText } from '../../../../components/shared/clipboard';
	import { useTheme } from '../../theme.svelte';
	import { exampleOfDemo, htmlOf } from '../code';
	import type { LoadedDemo } from '../documents';
	import { stayInPlace } from '../place';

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
	}

	/** An example of a page of components: the pills of its states, its stage, its caption and, under it, the bar with its code. */
	let { id, views, title, caption, screen, flush, drawn }: Props = $props();

	const uid = $props.id();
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
	const CHEVRON_DOWN = 'M480-344 240-584l56-56 184 184 184-184 56 56-240 240Z';
	const CHEVRON_UP = 'm296-345-56-56 240-240 240 240-56 56-184-184-184 184Z';

	const COPY = 'M360-240q-33 0-56.5-23.5T280-320v-480q0-33 23.5-56.5T360-880h360q33 0 56.5 23.5T800-800v480q0 33-23.5 56.5T720-240H360Zm0-80h360v-480H360v480ZM200-80q-33 0-56.5-23.5T120-160v-560h80v560h440v80H200Zm160-240v-480 480Z';
	const CHECK = 'M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z';

	// The arrow turns back, against the clock: the example goes back to how it opened
	const RESET = 'M480-160q-134 0-227-93t-93-227q0-134 93-227t227-93q69 0 132 28.5T720-690v-110h80v280H520v-80h168q-32-56-87.5-88T480-720q-100 0-170 70t-70 170q0 100 70 170t170 70q77 0 139-44t87-116h84q-28 106-114 173t-196 67Z';

	let open = $state(false);
	// Each time it is reset the example is born again, as the page opened it: what was chosen, written, removed and opened goes back
	let turn = $state(0);
	const heights = $derived(drawn === undefined ? undefined : [drawn].flat());
	const covered = $derived(screen !== undefined || drawn !== undefined);
	let bar = $state<HTMLElement>();
	let copied = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;
	$effect(() => () => clearTimeout(timer));

	/** The file of the example is asked for as the pointer or the focus comes to Copiar, so it is here by the time it is pressed. */
	const load = async () => {
		const { id, demo } = view;
		return (sources[id] ??= await demo.source());
	};

	/** Copies the Svelte of the example, its code closed, as the copy of the code block does: the clipboard or, when the browser does not give it, the old command. */
	async function copy() {
		// Asked for at once, inside the press, even when the file of the example is still on its way
		const text = source === undefined ? load().then((ready) => exampleOfDemo(ready, file).svelte) : exampleOfDemo(source, file).svelte;
		if (!(await copyText(text, bar!))) return;
		copied = true;
		clearTimeout(timer);
		timer = setTimeout(() => (copied = false), 2000);
	}
	let tab = $state<'svelte' | 'html'>('svelte');
	let html = $state<string>();
	let stage = $state<HTMLElement>();

	$effect(() => {
		if (open) void load();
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
	<!-- A drawn screen cuts and covers what is in it: its caption goes under it -->
	{#if caption && covered}{@render note()}{/if}
	<div class="bar" data-bar bind:this={bar}>
		<button type="button" class="t-btn t-btn--text t-btn--small" aria-expanded={open} aria-controls="{uid}-code" onclick={() => (open = !open)}>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={open ? CHEVRON_UP : CHEVRON_DOWN} /></svg>
			{open ? 'Ocultar código' : 'Ver código'}
		</button>
		<span class="said" role="status">{copied ? 'Copiado' : ''}</span>
		<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Copiar código" onclick={copy} onpointerenter={load} onfocus={load}>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={copied ? CHECK : COPY} /></svg>
		</button>
		<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Reiniciar ejemplo" onclick={() => turn++}>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path transform="matrix(-1 0 0 1 960 0)" d={RESET} /></svg>
		</button>
	</div>
	<div id="{uid}-code" data-code hidden={!open}>
		{#if open && example}
			<CodeBlock bind:tab svelte={example.svelte} html={example.scripted ? html : undefined} file={example.file} kind={example.kind} label="Código de {example.file}" copyLabel="Copiar código" copiedLabel="Copiado" compact={narrow.current} />
		{/if}
	</div>
</div>

<style>
	/* Only the arrangement of Telar pieces: the frame of the example, its stage and its bar */
	.demo {
		border: 1px solid var(--line);
		border-radius: var(--radius-block);
		overflow: hidden;
		margin-top: 8px;
		scroll-margin-top: 80px;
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
	.bar {
		display: flex;
		align-items: center;
		gap: 4px;
		padding: 4px 8px 4px 12px;
		border-top: 1px solid var(--line);
	}
	/* The room between View code and the actions; what Copiar says is heard, not seen, so the bar keeps its size */
	.said {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	.bar > button {
		padding: 0 12px;
		gap: 6px;
		font: 500 14px/20px var(--font-text);
	}
	/* It opens the code under it, not a menu: open, it keeps the look it has closed and is pressed only while pressed */
	.bar > button[aria-expanded='true']:not(:active) {
		background: none;
	}
	@media (hover: hover) {
		.bar > button[aria-expanded='true']:not(:active):hover {
			background: color-mix(in srgb, var(--text) 6%, transparent);
		}
	}
	[data-code] :global(.t-codeblock) {
		border-radius: 0;
		border-top: 1px solid var(--line);
	}
	@media (max-width: 719px) {
		.stage {
			padding: 24px 16px;
		}
	}
</style>
