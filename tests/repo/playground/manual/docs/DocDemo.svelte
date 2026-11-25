<script lang="ts">
	import type { Component } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import CodeBlock from '../../../../../components/CodeBlock.svelte';
	import { exampleOfDemo, htmlOf } from '../code';
	import { screenAddress } from '../routes';

	/** An example of a page of components: its stage, its caption and, under it, the bar with its code and the link to its gallery in the playground. */
	let { id, path, demo, piece, caption, screen, phone, mode, view }: { id: string; path: string; demo: { component: Component; source: string }; piece: string; caption?: string; screen?: number; phone?: { gap: number; scrolled?: number; compact?: boolean }; mode: 'light' | 'dark'; view?: 'light' | 'dark' } = $props();

	const uid = $props.id();
	const Demo = $derived(demo.component);
	const narrow = new MediaQuery('max-width: 719px');
	const example = $derived(exampleOfDemo(demo.source, `${id.replace(/(^|-)(\w)/g, (_, __, letter: string) => letter.toUpperCase())}.svelte`));
	const CHEVRON_DOWN = 'M480-344 240-584l56-56 184 184 184-184 56 56-240 240Z';
	const CHEVRON_UP = 'm296-345-56-56 240-240 240 240-56 56-184-184-184 184Z';
	const FULL = 'M120-120v-200h80v120h120v80H120Zm520 0v-80h120v-120h80v200H640ZM120-640v-200h200v80H200v120h-80Zm640 0v-120H640v-80h200v200h-80Z';
	const OPEN = 'M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h280v80H200v560h560v-280h80v280q0 33-23.5 56.5T760-120H200Zm188-212-56-56 372-372H560v-80h280v280h-80v-144L388-332Z';

	let open = $state(false);
	let tab = $state<'svelte' | 'html'>('svelte');
	let html = $state<string>();
	let stage = $state<HTMLElement>();

	$effect(() => {
		if (open && stage) html = htmlOf(stage);
	});
</script>

<div class="demo" id="demo-{id}" data-demo={id}>
	<div class="stage" class:screen={screen !== undefined} class:phone={phone !== undefined} class:compact={phone?.compact} style:height={screen === undefined ? undefined : `${screen}px`} style:--gap={phone ? `${phone.gap}px` : undefined} style:--lift={phone?.scrolled === undefined ? undefined : `${phone.scrolled - (phone.compact ? 40 : 52)}px`} data-stage bind:this={stage}>
		{#if phone}<div class="sb" data-chrome aria-hidden="true"><span>9:41</span><span class="sbr"></span></div>{/if}
		<Demo />
		{#if phone}<div class="hi" data-chrome aria-hidden="true"></div>{/if}
		{#if caption && !phone}<span class="t-help" data-caption>{caption}</span>{/if}
	</div>
	{#if caption && phone}<span class="t-help caption" data-caption>{caption}</span>{/if}
	<div class="bar" data-bar>
		<button type="button" class="t-btn t-btn--text t-btn--small" aria-expanded={open} aria-controls="{uid}-code" onclick={() => (open = !open)}>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={open ? CHEVRON_UP : CHEVRON_DOWN} /></svg>
			{open ? 'Ocultar código' : 'Ver código'}
		</button>
		<span></span>
		{#if narrow.current}
			<a class="t-iconbtn t-iconbtn--plain" href={screenAddress(path, id, view)} aria-label="Abrir a pantalla completa">
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={FULL} /></svg>
			</a>
		{/if}
		<a class="t-iconbtn t-iconbtn--plain" href="?piece={piece}&theme={mode}" aria-label="Abrir en el playground">
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={OPEN} /></svg>
		</a>
	</div>
	<div id="{uid}-code" data-code hidden={!open}>
		{#if open}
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
		/* What an example layers (a menu, a sheet, a raised row) stays inside it: the bars of the manual are above every example */
		isolation: isolate;
	}
	.stage {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: 16px;
		padding: 40px 48px;
	}
	/* A layer that covers its screen is drawn over a box that contains it: the veil and the sheet fill the box, not the page */
	.stage.screen {
		position: relative;
		overflow: hidden;
		transform: translateZ(0);
		padding: 0;
		margin: 16px;
		border: 1px solid var(--line);
		border-radius: var(--radius-block);
		background: var(--surface);
	}
	.stage.screen > :global(*) {
		max-width: none;
		width: auto;
		align-self: stretch;
	}
	/* A screen of a phone: its box, its status bar and its home indicator are the manual's; the blocks of the screen stack inside it, and what is positioned (tab bar, button) sits against the phone */
	.stage.phone {
		position: relative;
		overflow: hidden;
		transform: translateZ(0);
		display: flex;
		flex-direction: column;
		gap: var(--gap, 16px);
		width: 360px;
		max-width: calc(100% - 32px);
		height: 760px;
		margin: 24px auto;
		padding: 52px 16px 120px;
		border-radius: 40px;
		background: var(--surface);
		box-shadow: 0 0 0 1px var(--line);
		color: var(--text);
	}
	.stage.phone > :global(*) {
		max-width: none;
		width: auto;
		align-self: stretch;
	}
	.stage.phone > :global(:nth-child(2)) {
		margin-top: var(--lift, 0);
	}
	.stage.phone > .sb {
		position: absolute;
		inset: 0 0 auto 0;
		height: 44px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 28px;
		font: 600 15px/20px var(--font-text);
		background: var(--surface);
		z-index: 3;
	}
	/* The compact phone: a thinner status bar and a smaller home indicator */
	.stage.phone.compact {
		padding-top: 40px;
	}
	.stage.phone.compact > .sb {
		height: 32px;
		padding: 0 24px;
		font: 600 13px/18px var(--font-text);
	}
	.stage.phone.compact > .hi {
		width: 120px;
		height: 4px;
		opacity: 0.5;
	}
	.sbr {
		width: 64px;
		height: 12px;
		border-radius: 4px;
		background: currentColor;
		opacity: 0.85;
	}
	.stage.phone > .hi {
		position: absolute;
		left: 50%;
		bottom: 8px;
		transform: translateX(-50%);
		width: 134px;
		height: 5px;
		border-radius: 999px;
		background: var(--text);
		z-index: 3;
	}
	.caption {
		display: block;
		padding: 0 16px 16px;
		text-align: center;
	}
	.stage > :global(*) {
		max-width: 560px;
		width: 100%;
		align-self: center;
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
