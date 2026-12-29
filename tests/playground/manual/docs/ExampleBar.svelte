<script lang="ts">
	import type { Snippet } from 'svelte';
	import { icons } from '../../icons';
	import { copyText } from '../../../../components/shared/clipboard';

	interface Props {
		open?: boolean;
		/** What Copiar copies, for an example that has code: the text, or the promise of it while its file is on its way. */
		text?: () => string | Promise<string>;
		/** The pointer or the focus comes to Copiar: its text can be asked for before it is pressed. */
		onnear?: () => void;
		/** Changes the mode of the example alone. */
		onmode?: () => void;
		modeLabel?: string;
		onreset?: () => void;
		/** The open code. */
		children?: Snippet;
	}

	/** The bar under an example, with its code under it: Ver código, Copiar, the mode where the example has one, and Reiniciar. */
	let { open = $bindable(false), text, onnear, onmode, modeLabel = 'Cambiar el modo del ejemplo', onreset, children }: Props = $props();

	const uid = $props.id();
	const CHEVRON_DOWN = 'M480-344 240-584l56-56 184 184 184-184 56 56-240 240Z';
	const CHEVRON_UP = 'm296-345-56-56 240-240 240 240-56 56-184-184-184 184Z';
	const COPY = 'M360-240q-33 0-56.5-23.5T280-320v-480q0-33 23.5-56.5T360-880h360q33 0 56.5 23.5T800-800v480q0 33-23.5 56.5T720-240H360Zm0-80h360v-480H360v480ZM200-80q-33 0-56.5-23.5T120-160v-560h80v560h440v80H200Zm160-240v-480 480Z';
	const CHECK = 'M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z';
	// The arrow turns back, against the clock: the example goes back to how it opened
	const RESET = 'M480-160q-134 0-227-93t-93-227q0-134 93-227t227-93q69 0 132 28.5T720-690v-110h80v280H520v-80h168q-32-56-87.5-88T480-720q-100 0-170 70t-70 170q0 100 70 170t170 70q77 0 139-44t87-116h84q-28 106-114 173t-196 67Z';

	let bar = $state<HTMLElement>();
	let copied = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;
	$effect(() => () => clearTimeout(timer));

	/** Copies the Svelte of the example, its code closed, as the copy of the code block does: the clipboard or, when the browser does not give it, the old command. */
	async function copy() {
		// Asked for at once, inside the press, even when the file of the example is still on its way
		if (!(await copyText(text!(), bar!))) return;
		copied = true;
		clearTimeout(timer);
		timer = setTimeout(() => (copied = false), 2000);
	}
</script>

<div class="bar" data-bar bind:this={bar}>
	{#if text}
		<button type="button" class="t-btn t-btn--text t-btn--small" aria-expanded={open} aria-controls="{uid}-code" onclick={() => (open = !open)}>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={open ? CHEVRON_UP : CHEVRON_DOWN} /></svg>
			{open ? 'Ocultar código' : 'Ver código'}
		</button>
	{/if}
	<span class="said" role="status">{copied ? 'Copiado' : ''}</span>
	{#if text}
		<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Copiar código" onclick={copy} onpointerenter={onnear} onfocus={onnear}>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={copied ? CHECK : COPY} /></svg>
		</button>
	{/if}
	{#if onmode}
		<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label={modeLabel} onclick={onmode}>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={icons.contrast} /></svg>
		</button>
	{/if}
	{#if onreset}
		<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Reiniciar ejemplo" onclick={onreset}>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path transform="matrix(-1 0 0 1 960 0)" d={RESET} /></svg>
		</button>
	{/if}
</div>
{#if children}
	<div id="{uid}-code" data-code hidden={!open}>
		{#if open}{@render children()}{/if}
	</div>
{/if}

<style>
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
		font: 500 15px/22px var(--font-text);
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
</style>
