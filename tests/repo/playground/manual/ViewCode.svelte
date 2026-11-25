<script lang="ts">
	import { MediaQuery } from 'svelte/reactivity';
	import CodeBlock from '../../../../components/CodeBlock.svelte';
	import { exampleOf, htmlOf } from './code';

	/**
	 * The code of one example of a page of the manual: a button that opens and closes it, and the code block under it. It reads
	 * the Svelte of the example from the file of its piece and its HTML from what `content` draws, so it depends on neither
	 * how the page lays the examples out nor on a copy of their code: wherever the page puts an example, this goes with it.
	 */
	let { source, name, content }: { source: string; name: string; content: HTMLElement | undefined } = $props();

	const uid = $props.id();
	// The manual is compact under 720, the same breakpoint as its bar
	const narrow = new MediaQuery('max-width: 719px');
	const example = $derived(exampleOf(source, name));
	const CHEVRON_DOWN = 'M480-344 240-584l56-56 184 184 184-184 56 56-240 240Z';
	const CHEVRON_UP = 'm296-345-56-56 240-240 240 240-56 56-184-184-184 184Z';

	let open = $state(false);
	let tab = $state<'svelte' | 'html'>('svelte');
	let html = $state<string>();

	// The HTML is what the example draws when the person looks at it
	$effect(() => {
		if (open && content) html = htmlOf(content);
	});
</script>

{#if example}
	<div class="code" data-code>
		<button type="button" class="t-btn t-btn--text t-btn--small" aria-expanded={open} aria-controls="{uid}-code" onclick={() => (open = !open)}>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={open ? CHEVRON_UP : CHEVRON_DOWN} /></svg>
			{open ? 'Ocultar código' : 'Ver código'}
		</button>
		<div id="{uid}-code" hidden={!open}>
			{#if open}
				<CodeBlock
					bind:tab
					svelte={example.svelte}
					html={example.scripted ? html : undefined}
					file={example.file}
					kind={example.kind}
					label="Código de {example.file}"
					copyLabel="Copiar código"
					copiedLabel="Copiado"
					compact={narrow.current}
				/>
			{/if}
		</div>
	</div>
{/if}

<style>
	/* Only the arrangement of Telar pieces: the button at the start, the block as wide as the example */
	.code {
		display: flex;
		flex-direction: column;
		gap: 8px;
		align-self: stretch;
	}
	.code > button {
		align-self: flex-start;
		padding: 0 12px;
		gap: 6px;
		font: 500 14px/20px var(--font-text);
	}
</style>
