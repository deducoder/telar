<script lang="ts">
	import DocDemo from './docs/DocDemo.svelte';
	import Device from './Device.svelte';
	import type { LoadedDocs } from './documents';
	import { icons } from '../icons';
	import { REPOSITORY } from './install';
	import { version, type ManualPage } from './pages';

	/** A page of components written from its board: the header of the canvas (its lead and its import), its sections with their examples, Which one and Rules. */
	let { page, docs, mode }: { page: ManualPage; docs: LoadedDocs; mode: 'light' | 'dark' } = $props();

	/**
	 * What the import line opens on GitHub, at the tag of the version the manual shows: the folder of the component it imports
	 * (`telar/components/Button.svelte` is `components/Button`), or the file itself when it is no component (`styles/telar.css`).
	 */
	const source = $derived.by(() => {
		const from = docs.import.match(/'telar\/([^']+)'/)?.[1] ?? '';
		const component = from.match(/^components\/(\w+)\.svelte$/)?.[1];
		return component
			? { name: component, href: `${REPOSITORY}/tree/v${version}/components/${component}` }
			: { name: from.split('/').pop()!, href: `${REPOSITORY}/blob/v${version}/${from}` };
	});

	const COPY = 'M360-240q-33 0-56.5-23.5T280-320v-480q0-33 23.5-56.5T360-880h360q33 0 56.5 23.5T800-800v480q0 33-23.5 56.5T720-240H360Zm0-80h360v-480H360v480ZM200-80q-33 0-56.5-23.5T120-160v-560h80v560h440v80H200Zm160-240v-480 480Z';
	const CHECK = 'M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z';
	let copied = $state(false);
	async function copy() {
		try {
			await navigator.clipboard.writeText(docs.import);
		} catch {
			// The clipboard is not available here: the line stays selectable
		}
		copied = true;
		setTimeout(() => (copied = false), 2000);
	}
</script>

<header>
	<p class="lead" data-description>{page.description}</p>
	<div class="import" data-import>
		<code>{docs.import}</code>
		<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label={copied ? 'Copiado' : 'Copiar'} onclick={copy}>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={copied ? CHECK : COPY} /></svg>
		</button>
		<a class="t-iconbtn t-iconbtn--plain" href={source.href} target="_blank" rel="noopener" aria-label="{source.name} en GitHub">
			<svg class="t-ico" viewBox="0 0 16 16" aria-hidden="true"><path d={icons.github} /></svg>
		</a>
	</div>
</header>

{#each docs.sections as section (section.id)}
	<section data-section={section.id}>
		<svelte:element this={`h${section.level}`} id={section.id}>
			{section.title}
			<a class="anchor" href="#{section.id}" aria-label="Enlace a {section.title}">#</a>
		</svelte:element>
		{#each section.blocks as block, at (at)}
			{#if block.type === 'text'}
				<p class="text">{@html block.text}</p>
			{:else if block.type === 'demo'}
				<DocDemo id={block.id} path={page.path} demo={docs.demos[block.id]} caption={block.caption} screen={block.screen} flush={block.flush} />
			{:else if block.type === 'device'}
				<figure class="phone" data-device-block={block.screen}>
					<Device fixture="ManualScreen" screen={block.screen} {mode} title={block.title} width={block.width} height={block.height} lazy />
					{#if block.caption}<figcaption class="t-help">{block.caption}</figcaption>{/if}
				</figure>
			{:else if block.type === 'rules'}
				<ul class="rules" data-rules>{#each block.items as item}<li>{@html item}</li>{/each}</ul>
			{:else if block.type === 'table'}
				<div class="scroll"><table><thead><tr>{#each block.head as cell}<th>{cell}</th>{/each}</tr></thead><tbody>{#each block.rows as row}<tr>{#each row as cell}<td>{cell}</td>{/each}</tr>{/each}</tbody></table></div>
			{/if}
		{/each}
	</section>
{/each}

{#if docs.which}
	<section data-section="which-one">
		<h2 id="which-one">Which one<a class="anchor" href="#which-one" aria-label="Enlace a Which one">#</a></h2>
		<div class="scroll" data-which>
			<table>
				<thead><tr>{#each docs.which.head as cell}<th>{cell}</th>{/each}</tr></thead>
				<tbody>{#each docs.which.rows as row}<tr>{#each row as cell}<td>{cell}</td>{/each}</tr>{/each}</tbody>
			</table>
		</div>
	</section>
{/if}

{#if docs.rules}
	<section data-section="rules">
		<h2 id="rules">Rules<a class="anchor" href="#rules" aria-label="Enlace a Rules">#</a></h2>
		<ul class="rules" data-rules>{#each docs.rules as item}<li>{@html item}</li>{/each}</ul>
	</section>
{/if}

<style>
	/* Only the arrangement of Telar pieces: the page of the canvas, in one column */
	/* A phone of its own size, centered, with its sentence under it */
	.phone {
		display: grid;
		justify-items: center;
		gap: 8px;
		margin: 0;
	}
	header {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 12px;
		margin-bottom: 8px;
	}
	.lead {
		margin: 0;
		font: 400 18px/28px var(--font-title);
		color: var(--text-muted);
	}
	.import {
		display: flex;
		align-items: center;
		gap: 8px;
		align-self: stretch;
		padding: 8px 8px 8px 20px;
		border-radius: 16px;
		background: var(--surface-alt);
	}
	.import code {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
		font: 400 13px/20px var(--font-mono);
	}
	section {
		min-width: 0;
	}
	section > :global(h2) {
		display: flex;
		align-items: baseline;
		gap: 8px;
		margin: 64px 0 8px;
		font: 400 30px/38px var(--font-title);
	}
	section > :global(h3) {
		display: flex;
		align-items: baseline;
		gap: 8px;
		margin: 40px 0 8px;
		font: 400 22px/28px var(--font-title);
	}
	.anchor {
		color: var(--text-muted);
		text-decoration: none;
		font: 400 18px/1 var(--font-text);
		opacity: 0.6;
	}
	.text {
		margin: 0 0 20px;
		max-width: 720px;
		font: 400 16px/24px var(--font-text);
	}
	.scroll {
		overflow-x: auto;
		margin-top: 8px;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font: 400 14px/20px var(--font-text);
	}
	th,
	td {
		padding: 10px 12px 10px 0;
		text-align: left;
		vertical-align: top;
		border-bottom: 1px solid var(--line);
	}
	th {
		font-weight: 500;
		color: var(--text-muted);
	}
	.rules {
		margin: 8px 0 0;
		padding-left: 20px;
		display: grid;
		gap: 8px;
		font: 400 15px/24px var(--font-text);
	}
</style>
