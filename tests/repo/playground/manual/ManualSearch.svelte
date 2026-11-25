<script lang="ts">
	import { tick, type Snippet } from 'svelte';
	import Layer from '../../../../components/Layer.svelte';
	import Sheet from '../../../../components/Sheet.svelte';
	import { icons } from '../icons';
	import { pages } from './pages';
	import { pieceFacts } from './pieces';
	import { address as addressOf } from './routes';
	import { indexOf, search } from './search';

	interface Props {
		open: boolean;
		/** The phone layout: the search is a full sheet and not a dialog. */
		narrow: boolean;
		view?: 'light' | 'dark';
	}

	let { open = $bindable(), narrow, view }: Props = $props();

	// The search of the manual is built from pieces Telar already has (a Layer or a Sheet, a field with its icon, rows that are links, the empty state):
	// 10 Docs draws only the closed button, so the open one has no piece of its own.
	const entries = indexOf(pages, pieceFacts);
	const uid = $props.id();
	let query = $state('');
	let active = $state(0);
	const found = $derived(search(entries, query));
	const text = $derived(query.trim());

	$effect(() => {
		if (open) {
			query = '';
			active = 0;
		}
	});
	$effect(() => {
		query;
		active = 0;
	});

	function onkeydown(event: KeyboardEvent) {
		const count = found.length;
		if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			event.preventDefault();
			if (!count) return;
			active = (active + (event.key === 'ArrowDown' ? 1 : -1) + count) % count;
			tick().then(() => document.getElementById(`${uid}-${active}`)?.scrollIntoView({ block: 'nearest' }));
		} else if (event.key === 'Enter' && count) {
			event.preventDefault();
			document.getElementById(`${uid}-${active}`)?.click();
		}
	}
</script>

{#snippet body()}
	<div class="t-field">
		<div class="t-affix">
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={icons.search} /></svg>
			<input
				class="t-input"
				type="search"
				role="combobox"
				aria-label="Buscar"
				aria-expanded={found.length > 0}
				aria-controls="{uid}-list"
				aria-activedescendant={found.length ? `${uid}-${active}` : undefined}
				autocomplete="off"
				autocapitalize="off"
				spellcheck="false"
				placeholder="Nombre de una página o de una pieza"
				data-initial
				bind:value={query}
				{onkeydown}
			/>
		</div>
	</div>
	<div class="results" aria-live="polite">
		{#if found.length}
			<div id="{uid}-list" class="list" role="listbox" aria-label="Resultados">
				{#each found as entry, at (entry.kind + entry.path + entry.title)}
					<a class="t-row" class:is-focus={at === active} id="{uid}-{at}" role="option" aria-selected={at === active} tabindex="-1" href={addressOf(entry.path, view)}>
						<span>{entry.title}<small>{entry.detail}</small></span>
					</a>
				{/each}
			</div>
		{:else if text}
			<div class="t-empty">
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={icons.search} /></svg>
				<h4>Sin resultados para «{text}»</h4>
				<p>Prueba con otro nombre.</p>
			</div>
		{:else}
			<p class="hint">Escribe parte del nombre de una página o de una pieza.</p>
		{/if}
	</div>
{/snippet}

{#if narrow}
	<Sheet bind:open size="full" title="Buscar" closeLabel="Cerrar">
		{@render body()}
	</Sheet>
{:else}
	<Layer bind:open role="dialog" label="Buscar" class="t-dialog search" motion="panel">
		{@render body()}
	</Layer>
{/if}

<style>
	/* Only the arrangement of Telar pieces: the dialog is the one of the system, placed high and wide and read from the left */
	:global(.t-dialog.search) {
		top: 96px;
		transform: none;
		max-width: 560px;
		padding: 16px;
		text-align: left;
		gap: 12px;
	}
	.results {
		display: flex;
		flex-direction: column;
		min-height: 0;
	}
	.list {
		display: flex;
		flex-direction: column;
		gap: 8px;
		max-height: min(60dvh, 480px);
		overflow-y: auto;
	}
	.hint {
		margin: 0;
		padding: 24px 8px;
		text-align: center;
		color: var(--text-muted);
		font: 400 15px/22px var(--font-text);
	}
</style>
