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
	}
</script>

<script lang="ts">
	import Layer from './Layer.svelte';

	interface Props {
		open?: boolean;
		/** What the palette is for a screen reader, and the name of its field. */
		label: string;
		/** What the empty field says. */
		placeholder: string;
		/** The name of the button that closes it. */
		closeLabel: string;
		/** What can be done from here. */
		actions?: PaletteEntry[];
		/** The places offered before anything is written. */
		shortcuts?: PaletteEntry[];
		/** The names of the groups of actions and of shortcuts. */
		actionsLabel: string;
		shortcutsLabel: string;
		/** What the person chose; the palette closes by itself. */
		onselect?: (entry: PaletteEntry) => void;
	}

	let { open = $bindable(false), label, placeholder, closeLabel, actions = [], shortcuts = [], actionsLabel, shortcutsLabel, onselect }: Props = $props();

	const uid = $props.id();

	const SEARCH = 'M784-120 532-372q-30 24-69 38t-83 14q-109 0-184.5-75.5T120-580q0-109 75.5-184.5T380-840q109 0 184.5 75.5T640-580q0 44-14 83t-38 69l252 252-56 56ZM380-400q75 0 127.5-52.5T560-580q0-75-52.5-127.5T380-760q-75 0-127.5 52.5T200-580q0 75 52.5 127.5T380-400Z';
	const CLOSE = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';

	const ENTER = 'M360-240 120-480l240-240 56 56-144 144h488v-160h80v240H272l144 144-56 56Z';

	let query = $state('');
	let active = $state(0);

	/** The groups that have something in them, each with the place of its first row among all the rows. */
	const groups = $derived.by(() => {
		let from = 0;
		return [
			{ name: actionsLabel, entries: actions },
			{ name: shortcutsLabel, entries: shortcuts }
		]
			.filter((group) => group.entries.length)
			.map((group) => {
				const placed = { ...group, from };
				from += group.entries.length;
				return placed;
			});
	});

	function choose(entry: PaletteEntry) {
		open = false;
		onselect?.(entry);
	}

	$effect(() => {
		if (!open) return;
		query = '';
		active = 0;
	});
</script>

{#snippet inside(entry: PaletteEntry)}
	{#if entry.icon}<span class="t-palette-tile"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={entry.icon} /></svg></span>{/if}
	<span class="t-palette-text"><b>{entry.title}</b>{#if entry.detail}<small>{entry.detail}</small>{/if}</span>
	<svg class="t-ico t-palette-go" viewBox="0 -960 960 960" aria-hidden="true"><path d={ENTER} /></svg>
{/snippet}

{#snippet row(entry: PaletteEntry, at: number)}
	<svelte:element
		this={entry.href ? 'a' : 'button'}
		type={entry.href ? undefined : 'button'}
		href={entry.href}
		id="{uid}-{at}"
		class="t-palette-item"
		role="option"
		aria-selected={at === active}
		onpointermove={() => (active = at)}
		onfocus={() => (active = at)}
		onclick={() => choose(entry)}
	>
		{@render inside(entry)}
	</svelte:element>
{/snippet}

<Layer bind:open {label} class="t-palette" motion="panel">
	<div class="t-palette-field">
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={SEARCH} /></svg>
		<input type="search" aria-label={label} autocomplete="off" autocapitalize="off" spellcheck="false" {placeholder} data-initial bind:value={query} />
		<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label={closeLabel} onclick={() => (open = false)}>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CLOSE} /></svg>
		</button>
	</div>
	{#if groups.length}
		<div class="t-palette-results">
			<div class="t-palette-list" role="listbox" aria-label={label}>
				{#each groups as group (group.name)}
					<div role="group" aria-label={group.name}>
						<div class="t-palette-group" aria-hidden="true">{group.name}</div>
						{#each group.entries as entry, at (entry.id)}
							{@render row(entry, group.from + at)}
						{/each}
					</div>
				{/each}
			</div>
		</div>
	{/if}
</Layer>
