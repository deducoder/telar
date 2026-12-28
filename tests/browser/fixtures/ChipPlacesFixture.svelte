<script lang="ts">
	import Avatar from '../../../components/Avatar/Avatar.svelte';
	import Chip from '../../../components/Chip/Chip.svelte';
	import ChipGroup from '../../../components/ChipGroup/ChipGroup.svelte';

	// Each kind of chip, in every piece that arranges what it holds: as it is alone, whatever the place gives to its other texts and buttons
	let { theme = 'light', size = 'default', group = '' }: { theme?: string; size?: 'small' | 'default'; group?: string } = $props();
	const kinds = ['on', 'off', 'avatar', 'removed', 'person'] as const;
	type Kind = (typeof kinds)[number];
	let removed = $state(0);
	let opened = $state(0);
	let turned = $state(0);
</script>

{#snippet face()}<Avatar name="Ana Ruiz" size="small" decorative />{/snippet}
{#snippet heart()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M200-440v-80h560v80H200Z" /></svg>{/snippet}
{#snippet chip(kind: Kind)}
	{#if kind === 'on'}<Chip label="Activos" {size} count={12} pressed />
	{:else if kind === 'off'}<Chip label="Activos" {size} count={12} start={heart} bind:pressed={() => false, () => turned++} />
	{:else if kind === 'avatar'}<Chip label="Ana Ruiz" {size} start={face} />
	{:else if kind === 'removed'}<Chip label="Diseño" {size} start={heart} removeLabel="Quitar Diseño" onremove={() => removed++} />
	{:else}<Chip label="Ana Ruiz" {size} start={face} removeLabel="Quitar Ana Ruiz" onremove={() => removed++} />{/if}
{/snippet}
{#snippet one(kind: Kind)}{#if group}<ChipGroup label="Etiquetas">{@render chip(kind)}</ChipGroup>{:else}{@render chip(kind)}{/if}{/snippet}

<div class="telar" data-theme={theme} data-removed={removed} data-opened={opened} data-turned={turned} style="background:var(--surface);color:var(--text);padding:16px;width:328px;box-sizing:content-box">
	{#each kinds as kind (kind)}
		<section id={kind} style="display:flex;flex-direction:column;gap:8px;margin-bottom:40px">
			<div data-place="alone">{@render one(kind)}</div>
			<div data-place="next to a long text" style="display:flex;gap:8px"><span style:flex={group && 1}>Un texto largo que ocupa varias líneas junto a lo que tiene al lado</span>{@render one(kind)}</div>
			<div data-place="row" class="t-row"><span>Elemento uno<small>Detalle breve</small></span>{@render one(kind)}</div>
			<div data-place="row that starts" class="t-row">{@render one(kind)}<span>Elemento uno</span></div>
			<div data-place="row that opens" class="t-row t-row--open"><button type="button" class="t-row-open" onclick={() => opened++}>Elemento</button>{@render one(kind)}</div>
			<div data-place="row that opens after it" class="t-row t-row--open">{@render one(kind)}<button type="button" class="t-row-open" onclick={() => opened++}>Elemento</button></div>
			<div data-place="line" class="t-group"><div class="t-line"><span>Elemento uno</span>{@render one(kind)}</div></div>
			<div data-place="line that starts" class="t-group"><div class="t-line">{@render one(kind)}<span>Elemento uno</span></div></div>
			<div data-place="data row" class="t-dl"><div class="t-dl-row"><span>Elemento</span>{@render one(kind)}</div></div>
			<div data-place="data row of two lines" class="t-dl"><div class="t-dl-row t-dl-row--2"><span><b>Elemento</b><small>Detalle</small></span>{@render one(kind)}</div></div>
			<div data-place="section head" class="t-sechead"><h3>Equipo</h3>{@render one(kind)}</div>
			<div data-place="card" class="t-card t-card--act"><div class="t-card-head"><div><h4>Proyecto</h4></div></div>{@render one(kind)}</div>
			<div data-place="card head" class="t-card t-card--act"><div class="t-card-head"><div><h4>Proyecto</h4></div>{@render one(kind)}</div></div>
			<div data-place="card that opens" class="t-card t-card--act t-card--open"><div class="t-card-head"><div><h4><a href="#tarjeta">Proyecto</a></h4></div></div>{@render one(kind)}</div>
			<div data-place="sheet head" class="t-sheet-head"><span></span><div><h2>Equipo</h2>{@render one(kind)}</div></div>
			<div data-place="dialog title" class="t-dialog-title"><h2>Equipo</h2>{@render one(kind)}</div>
			<label data-place="option" class="t-choice"><span>Elemento</span>{@render one(kind)}<input type="radio" class="t-radio" name="who-{kind}" /></label>
			<label data-place="check line" class="t-checkline"><input type="checkbox" class="t-check" /><span>Elemento</span>{@render one(kind)}</label>
			<div data-place="sorted row" class="t-sort"><div class="it no-grip"><span>Elemento</span>{@render one(kind)}</div></div>
			<div data-place="total" class="t-total"><span>Total</span>{@render one(kind)}</div>
			<div data-place="field" class="t-field"><span class="t-label">Etiquetas</span>{@render one(kind)}</div>
			<div data-place="label row" class="t-label-row"><span class="t-label">Etiquetas</span>{@render one(kind)}</div>
			<div data-place="toolbar" class="t-toolbar">{@render one(kind)}</div>
			<div data-place="read text" class="t-read"><p>Un texto.</p>{@render one(kind)}</div>
			<div data-place="side panel head" class="t-sidepanel"><div class="t-sidepanel-head"><div><h2>Equipo</h2>{@render one(kind)}</div></div></div>
			<div data-place="notice" class="t-notice"><span>Un aviso</span>{@render one(kind)}</div>
			<div data-place="first of a card head" class="t-card t-card--act"><div class="t-card-head">{@render one(kind)}<button type="button" class="t-btn">Uno</button></div></div>
			<div data-place="last of a card head" class="t-card t-card--act"><div class="t-card-head"><div><h4>Proyecto</h4></div>{@render one(kind)}</div></div>
			<div data-place="alone in a sheet head" class="t-sheet-head"><span></span>{@render one(kind)}<span></span></div>
			<div data-place="alone in a side panel head" class="t-sidepanel"><div class="t-sidepanel-head">{@render one(kind)}</div></div>
			<div data-place="column of a board" class="t-board-col">{@render one(kind)}</div>
			<div data-place="figures" class="t-figs">{@render one(kind)}</div>
			<div data-place="data" class="t-dl">{@render one(kind)}</div>
			<div data-place="range" class="t-range">{@render one(kind)}</div>
			<div data-place="footer" class="t-foot"><div class="who">{@render one(kind)}</div></div>
			<div data-place="empty" class="t-empty">{@render one(kind)}</div>
		</section>
	{/each}
</div>
