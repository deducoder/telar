<script lang="ts">
	import type { Component } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import CodeBlock from '../../../../../components/CodeBlock/CodeBlock.svelte';
	import { exampleOfDemo, htmlOf } from '../code';
	import { stayInPlace } from '../place';
	import { screenAddress } from '../routes';

	/** An example of a page of components: its stage, its caption and, under it, the bar with its code and the link to its gallery in the playground. */
	let { id, path, demo, piece, caption, screen, flush, mode, view }: { id: string; path: string; demo: { component: Component; source: () => Promise<string> }; piece: string; caption?: string; screen?: number; flush?: boolean; mode: 'light' | 'dark'; view?: 'light' | 'dark' } = $props();

	const uid = $props.id();
	const Demo = $derived(demo.component);
	const narrow = new MediaQuery('max-width: 719px');
	let source = $state<string>();
	const example = $derived(source === undefined ? undefined : exampleOfDemo(source, `${id.replace(/(^|-)(\w)/g, (_, __, letter: string) => letter.toUpperCase())}.svelte`));
	const CHEVRON_DOWN = 'M480-344 240-584l56-56 184 184 184-184 56 56-240 240Z';
	const CHEVRON_UP = 'm296-345-56-56 240-240 240 240-56 56-184-184-184 184Z';
	const FULL = 'M120-120v-200h80v120h120v80H120Zm520 0v-80h120v-120h80v200H640ZM120-640v-200h200v80H200v120h-80Zm640 0v-120H640v-80h200v200h-80Z';
	const OPEN = 'M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h280v80H200v560h560v-280h80v280q0 33-23.5 56.5T760-120H200Zm188-212-56-56 372-372H560v-80h280v280h-80v-144L388-332Z';

	let open = $state(false);
	let tab = $state<'svelte' | 'html'>('svelte');
	let html = $state<string>();
	let stage = $state<HTMLElement>();

	$effect(() => {
		if (open && source === undefined) void demo.source().then((text) => (source = text));
	});

	$effect(() => {
		if (open && stage) html = htmlOf(stage);
	});
</script>

<div class="demo" id="demo-{id}" data-demo={id}>
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (it only keeps the links of the example from leaving the page; the keys of a link reach it as a click) -->
	<div class="stage" class:screen={screen !== undefined} class:flush style:height={screen === undefined ? undefined : `${screen}px`} data-stage bind:this={stage} onclick={stayInPlace}>
		<Demo />
		{#if caption}<span class="t-help" data-caption>{caption}</span>{/if}
	</div>
	<div class="bar" data-bar>
		<button type="button" class="t-btn t-btn--text t-btn--small" aria-expanded={open} aria-controls="{uid}-code" onclick={() => (open = !open)}>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={open ? CHEVRON_UP : CHEVRON_DOWN} /></svg>
			{open ? 'Ocultar código' : 'Ver código'}
		</button>
		<span></span>
		<a class="t-iconbtn t-iconbtn--plain" href={screenAddress(path, id, view)} aria-label="Abrir a pantalla completa">
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={FULL} /></svg>
		</a>
		<a class="t-iconbtn t-iconbtn--plain" href="?piece={piece}&theme={mode}" aria-label="Abrir en el playground">
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={OPEN} /></svg>
		</a>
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
	/* Centred while it fits; wider than its box, it starts at its left edge so a slide reaches all of it.
	   The veil and the panel of an open layer are not part of that row: they take their own size, as in a product */
	.stage > :global(:not(:where(.t-veil, [aria-modal='true']))) {
		max-width: 560px;
		width: 100%;
		align-self: safe center;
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
	.stage.flush > [data-caption] {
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
	.bar > span {
		flex: 1;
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
