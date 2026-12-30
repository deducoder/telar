<script lang="ts">
	import DocDemo from './docs/DocDemo.svelte';
	import type { LoadedDocs } from './documents';
	import See from './foundations/See.svelte';
	import ImportLine from './ImportLine.svelte';
	import type { ManualPage } from './pages';
	import { namesAState } from './states/mentions';

	/** A page of components written from its board: its lead, its sections with the import of the components each one presents and their examples, Which one and Rules. */
	let { page, docs }: { page: ManualPage; docs: LoadedDocs } = $props();

	/** Whether it presents its component with an example to try: the others go in the same box as that one. */
	const tried = $derived(docs.sections.some((section) => section.blocks.some((block) => block.type === 'try')));

	// Only a page that uses them brings them: the others do not pay for the controls
	const { TryIt, StateTable } = $derived(docs.trying ?? {});

	const toStates = [{ what: 'Qué significa cada estado y cuál gana', path: 'foundations/states', where: 'States' }];
	const blocks = $derived(docs.sections.flatMap((section) => section.blocks));
	/** The states of a piece that opens over the page do not fit in a table: each one is drawn in its window, and the same link goes under them. */
	const drawsStates = (id: string, type: string) => type === 'state-table' || (tried && id === 'states' && type === 'states');
	/** Whether it names a state with no table that draws them, whose section already leads to the page of the states. */
	const statesNamed = $derived(!docs.sections.some(({ id, blocks }) => blocks.some(({ type }) => drawsStates(id, type))) && namesAState(JSON.stringify([page.description, blocks, docs.which, docs.rules, docs.apis])));

	const presented = $derived(docs.sections.flatMap(({ components }) => components ?? []));

	/** The components whose section ends with the section at `index`: the subsections of a section are part of it, so its props go after the last one. */
	const endingAt = (index: number) =>
		docs.sections.flatMap(({ components, level }, at) => {
			const next = docs.sections.findIndex((other, place) => place > at && other.level <= level);
			return components && index === (next < 0 ? docs.sections.length : next) - 1 ? components.map((name) => ({ name, level, title: (part: string) => (components.length > 1 ? `${name} ${part.toLowerCase()}` : part) })) : [];
		});
	/** `RangeField` is `range-field`, as an address names it. */
	const kebab = (name: string) => name.replace(/(?<!^)([A-Z])/g, '-$1').toLowerCase();
</script>

<header>
	<p class="lead" data-description>{page.description}</p>
</header>

{#snippet grid(head: string[], rows: string[][])}
	<div class="scroll"><table><thead><tr>{#each head as cell}<th>{@html cell}</th>{/each}</tr></thead><tbody>{#each rows as row}<tr>{#each row as cell}<td>{@html cell}</td>{/each}</tr>{/each}</tbody></table></div>
{/snippet}

<!-- What its README says of its props. Its titles are h4 at any level, which «On this page» and the search leave out: they are not sections of the page -->
{#snippet api(name: string, level: number, title: (part: string) => string | undefined)}
	{#each docs.apis[name] as { heading, blocks } (heading)}
		{@const id = `${kebab(name)}-${heading.toLowerCase()}`}
		{@const says = title(heading)}
		{#if says}<h4 {id} class:sub={level === 3} aria-level={level + 1}>{says} <a class="anchor" href="#{id}" aria-label="Enlace a {heading} de {name}">#</a></h4>{/if}
		{#each blocks as block}
			{#if 'rows' in block}{@render grid(block.head, block.rows)}{:else}<p class="text note">{@html block.text}</p>{/if}
		{/each}
	{/each}
{/snippet}

{#each docs.sections as section, index (section.id)}
	<section data-section={section.id}>
		<svelte:element this={`h${section.level}`} id={section.id}>
			{section.title}
			<a class="anchor" href="#{section.id}" aria-label="Enlace a {section.title}">#</a>
		</svelte:element>
		{#if section.components}
			<div class="imports">{#each section.components as name (name)}<ImportLine {name} />{/each}</div>
		{/if}
		{#each section.blocks as block, at (at)}
			{#if block.type === 'text'}
				<p class="text">{@html block.text}</p>
			{:else if block.type === 'demo'}
				<DocDemo id={block.id} views={[{ id: block.id, demo: docs.demos[block.id] }]} title={section.title} caption={block.caption} screen={block.screen} flush={block.flush} drawn={block.drawn} inset={docs.trying?.Inset} />
			{:else if block.type === 'try' && TryIt}
				<TryIt id={block.id} piece={block.piece} loaded={docs.attempts[block.id]} />
			{:else if block.type === 'state-table' && StateTable}
				<StateTable loaded={docs.attempts[block.id]} />
			{:else if block.type === 'states'}
				<DocDemo id={block.id} views={block.states.map((one) => ({ ...one, demo: docs.demos[one.id] }))} title={section.title} screen={block.screen} flush={block.flush} drawn={block.drawn} inset={docs.trying?.Inset} />
			{:else if block.type === 'rules'}
				<ul class="rules" data-rules>{#each block.items as item}<li>{@html item}</li>{/each}</ul>
			{:else if block.type === 'table'}
				{@render grid(block.head, block.rows)}
			{/if}
			{#if drawsStates(section.id, block.type)}<See items={toStates} />{/if}
		{/each}
	</section>
	{#each tried ? [] : endingAt(index) as { name, level, title } (name)}
		<section data-api={name}>{@render api(name, level, title)}</section>
	{/each}
{/each}

{#if tried && presented.some((name) => docs.apis[name].length)}
	<!-- Its props are at the end of the page, as a section of it. The title of the section is the one of the props of a component alone -->
	<section data-section="props">
		<h2 id="props">Props<a class="anchor" href="#props" aria-label="Enlace a Props">#</a></h2>
		{#each presented as name (name)}
			<div data-api={name}>{@render api(name, 2, (part) => (presented.length > 1 ? `${name} ${part.toLowerCase()}` : part === 'Props' ? undefined : part))}</div>
		{/each}
	</section>
{/if}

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

{#if statesNamed}<See items={toStates} />{/if}

<style>
	/* Only the arrangement of Telar pieces: the page of the canvas, in one column */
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
	.imports {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 8px;
		margin: 12px 0 16px;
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
	section > :global(h3),
	h4 {
		display: flex;
		align-items: baseline;
		gap: 8px;
		margin: 40px 0 8px;
		font: 400 22px/28px var(--font-title);
	}
	h4.sub {
		font: 400 18px/24px var(--font-title);
	}
	.anchor {
		color: var(--text-muted);
		text-decoration: none;
		font: 400 16px/24px var(--font-text);
		opacity: 0.6;
	}
	.text {
		margin: 0 0 20px;
		max-width: 720px;
		font: 400 16px/24px var(--font-text);
	}
	.note {
		margin: 16px 0 0;
	}
	/* A text sits next to the example it explains and apart from the one before */
	.text:has(+ :global([data-demo])) {
		margin-bottom: 12px;
	}
	section > :global(:is([data-demo], [data-state-table]) + .text) {
		margin-top: 24px;
	}
	.scroll {
		overflow-x: auto;
		margin-top: 8px;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font: 400 15px/22px var(--font-text);
	}
	th,
	td {
		padding: 10px 12px 10px 0;
		text-align: left;
		vertical-align: top;
		border-bottom: 1px solid var(--line);
	}
	/* On a phone the table slides: what a prop does keeps a width to be read in, so its rows are not as tall as a column of single words */
	@media (max-width: 719px) {
		[data-api] td:nth-child(4) {
			min-width: 240px;
		}
	}
	th {
		font: 500 14px/20px var(--font-text);
		color: var(--text-muted);
	}
	/* The code of a cell keeps its own size, so the names of the props leave their room to what they do */
	td :global(code) {
		font: 400 14px/22px var(--font-mono);
	}
	.rules {
		margin: 8px 0 0;
		padding-left: 20px;
		display: grid;
		gap: 8px;
		font: 400 15px/22px var(--font-text);
	}
	/* The rules after an example go as far from it as a text */
	section > :global(:is([data-demo], [data-state-table]) + .rules) {
		margin-top: 24px;
	}
	/* What follows a table or a list of the same section goes as far from it as from a paragraph */
	section > :is(.scroll, .rules) + :global(:is(.scroll, .rules, .text, [data-demo])) {
		margin-top: 20px;
	}
</style>
