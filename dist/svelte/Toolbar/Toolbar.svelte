<script lang="ts">
	import '../shared/hold.js';
	import type { ComponentProps, Snippet } from 'svelte';
	import Button from '../Button/Button.svelte';
	import Select from '../Select/Select.svelte';

	interface View {
		value: string;
		/** The name of the button for a screen reader: it has an icon and no text. */
		label: string;
		/** The path of the icon, from the iconography of the tokens. */
		icon: string;
	}

	interface Filter {
		/** Its name in `chosen`. */
		key: string;
		/** What it filters by, for a screen reader: «Categoría». */
		label: string;
		/** What it says while nothing is chosen, and the first of its list, which takes the filter off: «Todas las categorías». */
		all: string;
		/** What can be chosen, as in `Select`. */
		options: ComponentProps<typeof Select>['options'];
	}

	interface Props {
		/** The placeholder and the name of the search. */
		searchLabel: string;
		search?: string;
		/** What the views control is for a screen reader. */
		viewsLabel?: string;
		/** The views the person switches between, like a list and a grid. Without them there is no control. */
		views?: View[];
		view?: string;
		/** What the list is filtered by, next to the search: each one is a `Select`. */
		filters?: Filter[];
		/** What is chosen in each filter, by its `key`; `null` or nothing while all are seen. */
		chosen?: Record<string, string | null>;
		/** What the filters are for a screen reader. */
		filtersLabel?: string;
		/** The button that takes every filter off, seen while one is on. */
		clearLabel?: string;
		/** The pills, in their own row under the search. */
		pills?: Snippet;
		onsearch?: (value: string) => void;
		onview?: (value: string) => void;
		/** Receives what is chosen in every filter. */
		onfilter?: (chosen: Record<string, string | null>) => void;
	}

	const SEARCH = 'M784-120 532-372q-30 24-69 38t-83 14q-109 0-184.5-75.5T120-580q0-109 75.5-184.5T380-840q109 0 184.5 75.5T640-580q0 44-14 83t-38 69l252 252-56 56ZM380-400q75 0 127.5-52.5T560-580q0-75-52.5-127.5T380-760q-75 0-127.5 52.5T200-580q0 75 52.5 127.5T380-400Z';

	let { searchLabel, search = $bindable(''), viewsLabel, views, view = $bindable(), filters, chosen = $bindable({}), filtersLabel = 'Filtros', clearLabel = 'Quitar filtros', pills, onsearch, onview, onfilter }: Props = $props();

	function choose(value: string) {
		if (value === view) return;
		view = value;
		onview?.(value);
	}

	let group = $state<HTMLElement>(), field = $state<HTMLInputElement>();
	const filtered = $derived(!!filters?.some((one) => chosen[one.key] != null));

	function filter(next: Record<string, string | null>) {
		chosen = next;
		onfilter?.(next);
	}

	/** Also when its form is reset, which `Select` does not tell in `onchange`. */
	function change(key: string, value: string | null) {
		if (value !== (chosen[key] ?? null)) filter({ ...chosen, [key]: value });
	}

	function clear() {
		// The button goes, so the first filter that can be used takes the focus it had
		if (group?.querySelector(':scope > button') === document.activeElement) (group?.querySelector<HTMLElement>('select:enabled') ?? field)?.focus();
		filter({ ...chosen, ...Object.fromEntries(filters!.map((one) => [one.key, null])) });
	}
</script>

{#snippet ways()}
	{#if views}
		<span class="t-toolbar-end"></span>
		<div class="t-seg t-seg--icons" role="group" aria-label={viewsLabel}>
			{#each views as v (v.value)}
				<button type="button" aria-pressed={v.value === view} aria-label={v.label} onclick={() => choose(v.value)}>
					<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={v.icon} /></svg>
				</button>
			{/each}
		</div>
	{/if}
{/snippet}

<div class="t-toolbar">
	<label class="t-affix">
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={SEARCH} /></svg>
		<input bind:this={field} class="t-input" type="search" placeholder={searchLabel} aria-label={searchLabel} bind:value={search} oninput={() => onsearch?.(search)} />
	</label>
	{#if filters?.length}
		<!-- The filters and the views go down together, so the views are never alone under the search -->
		<div class="t-toolbar-tools">
			<div bind:this={group} class="t-toolbar-filters" role="group" aria-label={filtersLabel}>
				{#each filters as one (one.key)}
					<Select compact small label={one.label} placeholder={one.all} optional={one.all} options={one.options} bind:value={() => chosen[one.key] ?? null, (value) => change(one.key, value ?? null)} />
				{/each}
				{#if filtered}<Button variant="text" small onclick={clear}>{clearLabel}</Button>{/if}
			</div>
			{@render ways()}
		</div>
	{:else}
		{@render ways()}
	{/if}
</div>
{#if pills}
	<div class="t-toolbar"><div class="t-toolbar-pills">{@render pills()}</div></div>
{/if}
