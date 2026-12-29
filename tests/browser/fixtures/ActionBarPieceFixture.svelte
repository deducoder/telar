<script lang="ts">
	import ActionBar from '../../../components/ActionBar/ActionBar.svelte';
	import AppShell from '../../../components/AppShell/AppShell.svelte';
	import DesktopShell from '../../../components/DesktopShell/DesktopShell.svelte';
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import Menu from '../../../components/Menu/Menu.svelte';
	import SideNav from '../../../components/SideNav/SideNav.svelte';
	import SummaryBar from '../../../components/SummaryBar/SummaryBar.svelte';
	import TabScreen from '../../../components/TabScreen/TabScreen.svelte';

	/**
	 * A list where what is chosen opens the bar. `names` are the actions, with `!` before one that does not apply; `Eliminar` takes what is
	 * chosen out of the list and `Quitar` only stops choosing it. The other ones are heard and change nothing.
	 * `at` is the screen it is in: a `page` with no frame, a box that scrolls (`scroller`), a tab screen with its `tabs` or without them
	 * (`bare`), an `AppShell` (`shell`) or a `DesktopShell` (`desk`), whose list scrolls in its own box on a computer.
	 * With `ask`, `Eliminar` asks first with a `Dialog`.
	 */
	let { theme = 'light', names = 'Exportar,Archivar,Eliminar', lines = '30', chosen = '', label = 'Con lo elegido', more = 'Más', at = 'page', summary = '', menu = '', ask = '' }: { theme?: string; names?: string; lines?: string; chosen?: string; label?: string; more?: string; at?: string; summary?: string; menu?: string; ask?: string } = $props();

	const ICON = 'm480-240 160-160-56-56-64 64v-168h-80v168l-64-64-56 56 160 160ZM200-640v440h560v-440H200Zm0 520q-33 0-56.5-23.5T120-200v-499q0-14 4.5-27t13.5-24l50-61q11-14 27.5-21.5T250-840h460q18 0 34.5 7.5T772-811l50 61q9 11 13.5 24t4.5 27v499q0 33-23.5 56.5T760-120H200Zm16-600h528l-34-40H250l-34 40Z';
	// svelte-ignore state_referenced_locally
	let rows = $state(Array.from({ length: Number(lines) }, (_, at) => at + 1));
	// svelte-ignore state_referenced_locally
	let picked = $state(chosen ? chosen.split(',').map(Number) : []);
	let heard = $state<string[]>([]);

	function act(name: string) {
		heard.push(name);
		if (name === 'Eliminar') rows = rows.filter((row) => !picked.includes(row));
		if (name === 'Eliminar' || name === 'Quitar') picked = [];
	}
	/** What the product changes by itself, without the person: the test sends its `names` or what is `picked`. */
	$effect(() => {
		const given = ({ detail }: CustomEvent) => {
			names = detail.names ?? names;
			picked = detail.picked ?? picked;
		};
		addEventListener('given', given as EventListener);
		return () => removeEventListener('given', given as EventListener);
	});
	const actions = $derived(names.split(',').map((name) => ({ label: name.replace('!', ''), icon: ICON, disabled: name.startsWith('!'), onclick: () => (ask && name === 'Eliminar' ? (asking = true) : act(name.replace('!', ''))) })));
	const tabs = ['Inicio', 'Elementos', 'Cuenta'].map((name) => ({ href: `#${name}`, label: name, icon: ICON }));
	const screen = $derived({ title: 'Elementos', summary: summary ? total : undefined });
	let asking = $state(false);
	let box = $state<HTMLElement>();
</script>

{#snippet list()}
	<div id="list" style="display:flex;flex-direction:column;gap:8px">
		{#each rows as row (row)}<label class="t-row"><input type="checkbox" class="t-check" value={row} bind:group={picked} aria-label="Elemento {row}" /><span>Elemento {row}</span></label>{/each}
	</div>
{/snippet}
{#snippet empty()}<div class="t-empty"><h4>Aún no hay elementos</h4></div>{/snippet}
{#snippet bar()}<ActionBar {actions} {label} moreLabel={more || undefined} open={picked.length > 0} scroller={box} />{/snippet}
{#snippet total()}<SummaryBar visible title="2 elementos" actionLabel="Continuar" />{/snippet}
{#snippet nav()}<SideNav label="Lugares" name="Telar" groups={[{ items: [{ href: '#inicio', label: 'Inicio', icon: ICON }] }]} account={{ href: '#cuenta', label: 'Cuenta', icon: ICON }} collapseLabel="Plegar" expandLabel="Abrir" storageKey="action-bar" />{/snippet}

<div class="telar" data-theme={theme} data-heard={heard.join()}>
	{#if at === 'tabs' || at === 'bare'}
		<TabScreen {...screen} {...at === 'tabs' ? { tabs, current: 1, label: 'Principal' } : {}}>{#if rows.length}{@render list()}{:else}{@render empty()}{/if}{@render bar()}</TabScreen>
	{:else if at === 'shell'}
		<AppShell {...screen} {nav} {tabs} current={1} label="Principal"><div bind:this={box} class="own">{@render list()}</div>{@render bar()}</AppShell>
	{:else if at === 'desk'}
		<div style="height:100dvh"><DesktopShell title="Elementos" {nav}><div class="own">{@render list()}</div>{@render bar()}</DesktopShell></div>
	{:else if at === 'scroller'}
		<div bind:this={box} id="box" style="height:100dvh;overflow:auto;padding:16px;box-sizing:border-box">{@render list()}</div>
		{@render bar()}
	{:else}
		<div style="padding:16px">{@render list()}</div>
		{@render bar()}
	{/if}
	{#if ask}
		<Dialog bind:open={asking} label="Eliminar lo elegido">
			<p>No se puede deshacer.</p>
			{#snippet footer()}<button class="t-btn" onclick={() => (asking = false)}>Conservar</button><button class="t-btn t-btn--primary" onclick={() => { act('Eliminar'); asking = false; }}>Sí, eliminar</button>{/snippet}
		</Dialog>
	{/if}
	{#if menu}
		<!-- Its three options fit in the window under it, but not over the bar -->
		<div id="menu" style="position:absolute;top:600px;right:16px"><Menu label="Opciones" triggerClass="t-btn" items={['Abrir', 'Mover', 'Copiar'].map((name) => ({ value: name, label: name }))}>{#snippet trigger()}Opciones{/snippet}</Menu></div>
	{/if}
</div>

<style>
	@media (min-width: 1024px) {
		.own {
			flex: 1;
			min-height: 0;
			overflow: auto;
		}
	}
</style>
