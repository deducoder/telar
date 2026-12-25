<script module lang="ts">
	/** Something a person can choose in a command palette: a result, an action or a shortcut. */
	export interface PaletteEntry {
		/** What tells it from the others. */
		id: string;
		title: string;
		/** The second line of its row. */
		detail?: string;
		/** The path of its icon, from the iconography of the tokens (a 960-unit icon). */
		icon?: string;
		/** Where it goes: it is then a link. Without it, `onselect` is what runs it. */
		href?: string;
		/** Other names it is found by. */
		names?: string[];
		/** The name of the group a result is read in: "Pages". */
		kind?: string;
		/** The product's choice for the menu of this link when it is held: `menu` keeps it, `none` takes it away. Without it, telar.css decides. */
		hold?: 'menu' | 'none';
	}
</script>

<script lang="ts">
	import '../shared/hold.js';
	import { tick, untrack } from 'svelte';
	import { mark } from '../shared/search';
	import { find } from './command-palette';
	import Layer, { layerIsOpen } from '../Layer/Layer.svelte';

	interface Props {
		open?: boolean;
		/** What the palette is for a screen reader, and the name of its field. */
		label: string;
		/** What the empty field says. */
		placeholder: string;
		/** The name of the button that closes it. */
		closeLabel: string;
		/** What is found by writing. */
		items?: PaletteEntry[];
		/** The name of the group of the best result. */
		bestLabel: string;
		/** What is said when nothing matches, with what was written, and the line under it. */
		noResultsLabel: (text: string) => string;
		noResultsHint?: string;
		/** What can be done from here. */
		actions?: PaletteEntry[];
		/** The places offered before anything is written. */
		shortcuts?: PaletteEntry[];
		/** The name of the group of the last results chosen, and where they are kept on this device. */
		recentLabel: string;
		storageKey: string;
		/** The names of the groups of actions and of shortcuts. */
		actionsLabel: string;
		shortcutsLabel: string;
		/** Whether ⌘K and Ctrl+K open it. Only one palette of a screen should answer to them. */
		shortcut?: boolean;
		/** The help of the keys, shown where there is a mouse: "↑↓ move". */
		hints?: string[];
		/** What the person chose; the palette closes by itself. */
		onselect?: (entry: PaletteEntry) => void;
	}

	let { open = $bindable(false), label, placeholder, closeLabel, items = [], bestLabel, noResultsLabel, noResultsHint, actions = [], shortcuts = [], recentLabel, storageKey, actionsLabel, shortcutsLabel, shortcut = true, hints = [], onselect }: Props = $props();

	const uid = $props.id();

	const SEARCH = 'M784-120 532-372q-30 24-69 38t-83 14q-109 0-184.5-75.5T120-580q0-109 75.5-184.5T380-840q109 0 184.5 75.5T640-580q0 44-14 83t-38 69l252 252-56 56ZM380-400q75 0 127.5-52.5T560-580q0-75-52.5-127.5T380-760q-75 0-127.5 52.5T200-580q0 75 52.5 127.5T380-400Z';
	const CLOSE = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';

	const RECENT = 'm612-292 56-56-148-148v-184h-80v216l172 172ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q133 0 226.5-93.5T800-480q0-133-93.5-226.5T480-800q-133 0-226.5 93.5T160-480q0 133 93.5 226.5T480-160Z';
	const KEPT = 3;
	const ENTER = 'M360-240 120-480l240-240 56 56-144 144h488v-160h80v240H272l144 144-56 56Z';

	let query = $state('');
	let active = $state(0);

	const text = $derived(query.trim());

	// The ids of the last results and shortcuts chosen. Without storage there are none, and the rest works the same
	function kept(): string[] {
		try {
			const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
			return Array.isArray(saved) ? saved.filter((id) => typeof id === 'string') : [];
		} catch {
			return [];
		}
	}

	function keep(id: string) {
		try {
			localStorage.setItem(storageKey, JSON.stringify([id, ...kept().filter((one) => one !== id)].slice(0, KEPT)));
		} catch {
			// This device cannot keep it
		}
	}

	let saved = $state<string[]>([]);
	// What was kept and the product still gives
	const recents = $derived(saved.flatMap((id) => [...items, ...shortcuts].find((one) => one.id === id) ?? []).slice(0, KEPT));

	/** What is read with nothing written, or what matches: the best result first and apart, the rest by kind and the actions last. */
	// A group is told from the others by its key: a product may call a kind as one of the groups of the palette
	function offered(): { key: string; name: string; entries: PaletteEntry[]; best?: boolean; icon?: string }[] {
		if (!text) {
			return [
				{ key: 'recent', name: recentLabel, entries: recents, icon: RECENT },
				{ key: 'actions', name: actionsLabel, entries: actions },
				{ key: 'shortcuts', name: shortcutsLabel, entries: shortcuts }
			];
		}
		const [best, ...rest] = find(items, actions, text);
		if (!best) return [];
		const results = rest.filter((one) => !actions.includes(one));
		const kinds = [...new Set(items.map((one) => one.kind ?? label))];
		return [
			{ key: 'best', name: bestLabel, entries: [best], best: true },
			...kinds.map((kind) => ({ key: `kind:${kind}`, name: kind, entries: results.filter((one) => (one.kind ?? label) === kind) })),
			{ key: 'actions', name: actionsLabel, entries: rest.filter((one) => actions.includes(one)) }
		];
	}

	/** The groups that have something in them, each with the place of its first row among all the rows. */
	const groups = $derived.by(() => {
		let from = 0;
		return offered()
			.filter((group) => group.entries.length)
			.map((group) => {
				const placed = { ...group, from };
				from += group.entries.length;
				return placed;
			});
	});

	// The visible height, which the keyboard of a phone cuts: the results end above it and slide inside their card
	let visible = $state<number>();
	$effect(() => {
		const viewport = window.visualViewport;
		if (!open || !viewport) return;
		const read = () => (visible = viewport.height);
		read();
		viewport.addEventListener('resize', read);
		return () => viewport.removeEventListener('resize', read);
	});

	const count = $derived(groups.reduce((total, group) => total + group.entries.length, 0));

	function opens(event: KeyboardEvent) {
		if (!shortcut || event.defaultPrevented || event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
		// Under another layer it would take the keys while it is out of sight
		if (!open && layerIsOpen()) return;
		event.preventDefault();
		open = true;
	}

	// The focus stays in the field: the arrows move what is active and Enter chooses it as a touch would
	function onkeydown(event: KeyboardEvent) {
		// While an input method composes, Enter and the arrows are its own (229 is how Safari says it)
		if (event.isComposing || event.keyCode === 229) return;
		if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			event.preventDefault();
			if (!count) return;
			active = (active + (event.key === 'ArrowDown' ? 1 : -1) + count) % count;
			tick().then(() => document.getElementById(`${uid}-${active}`)?.scrollIntoView?.({ block: 'nearest' }));
		} else if (event.key === 'Enter' && count) {
			event.preventDefault();
			document.getElementById(`${uid}-${active}`)?.click();
		}
	}

	// Where the focus was when it opened
	let opener: HTMLElement | null = null;
	$effect(() => {
		if (open) opener = untrack(() => document.activeElement as HTMLElement | null);
	});

	function choose(entry: PaletteEntry) {
		if (!actions.includes(entry)) keep(entry.id);
		open = false;
		// The focus goes back before the product answers: a layer it opens then gives it back to there, and not to a row that is gone
		opener?.focus({ preventScroll: true });
		onselect?.(entry);
	}

	$effect(() => {
		if (!open) return;
		query = '';
		active = 0;
		saved = kept();
	});

	let list = $state<HTMLElement>();
	$effect(() => {
		void query;
		active = 0;
		if (list) list.scrollTop = 0;
	});

	// The product may give fewer rows while it is open
	$effect(() => {
		if (active && active >= count) active = Math.max(count - 1, 0);
	});
</script>

{#snippet inside(entry: PaletteEntry, icon: string | undefined)}
	{#if icon}<span class="t-palette-tile"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={icon} /></svg></span>{/if}
	{@const [before, match, after] = mark(entry.title, text)}
	<span class="t-palette-text"><b>{before}{#if match}<mark>{match}</mark>{/if}{after}</b>{#if entry.detail}<small>{entry.detail}</small>{/if}</span>
	<svg class="t-ico t-palette-go" viewBox="0 -960 960 960" aria-hidden="true"><path d={ENTER} /></svg>
{/snippet}

{#snippet row(entry: PaletteEntry, at: number, icon: string | undefined, best?: boolean)}
	<svelte:element
		this={entry.href ? 'a' : 'button'}
		type={entry.href ? undefined : 'button'}
		href={entry.href}
		data-hold={entry.href ? entry.hold : undefined}
		id="{uid}-{at}"
		class={['t-palette-item', best && 'is-best']}
		role="option"
		aria-selected={at === active}
		onpointermove={() => (active = at)}
		onfocus={() => (active = at)}
		onclick={() => choose(entry)}
	>
		{@render inside(entry, icon)}
	</svelte:element>
{/snippet}

<svelte:window onkeydown={opens} />

<Layer bind:open {label} class="t-palette" motion="panel" style={visible ? `--palette-visible:${visible}px` : undefined}>
	<div class="t-palette-field">
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={SEARCH} /></svg>
		<input type="search" role="combobox" aria-label={label} aria-expanded={count > 0} aria-controls={count ? `${uid}-list` : undefined} aria-activedescendant={count ? `${uid}-${active}` : undefined} {onkeydown} autocomplete="off" autocapitalize="off" spellcheck="false" {placeholder} data-initial bind:value={query} />
		<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label={closeLabel} onclick={() => (open = false)}>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CLOSE} /></svg>
		</button>
	</div>
	<!-- It is there before it has something to say: a screen reader does not read a live region that is born with its text -->
	<p class="t-vh" role="status">{text && !groups.length ? noResultsLabel(text) : ''}</p>
	{#if text && !groups.length}
		<div class="t-palette-results">
			<div class="t-empty">
				<h4>{noResultsLabel(text)}</h4>
				{#if noResultsHint}<p>{noResultsHint}</p>{/if}
			</div>
		</div>
	{:else if groups.length}
		<div class="t-palette-results">
			<div bind:this={list} id="{uid}-list" class="t-palette-list" role="listbox" aria-label={label}>
				{#each groups as group (group.key)}
					<div role="group" aria-label={group.name}>
						<div class="t-palette-group" aria-hidden="true">{group.name}</div>
						{#each group.entries as entry, at (entry.id)}
							{@render row(entry, group.from + at, group.icon ?? entry.icon, group.best)}
						{/each}
					</div>
				{/each}
			</div>
		</div>
	{/if}
	{#if hints.length && count}
		<div class="t-palette-keys" aria-hidden="true">{#each hints as hint (hint)}<span>{hint}</span>{/each}</div>
	{/if}
</Layer>
