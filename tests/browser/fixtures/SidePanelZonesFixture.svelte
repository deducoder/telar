<script lang="ts">
	import DesktopShell from '../../../components/DesktopShell/DesktopShell.svelte';
	import SideNav from '../../../components/SideNav/SideNav.svelte';
	import SidePanel from '../../../components/SidePanel/SidePanel.svelte';

	// A SidePanel with the zones of the product, as the panel of a desktop. `head` and `foot`: none leaves that zone out, and the foot has
	// a `decide` pair or its buttons at the left. `lines`: how much text. `field`: a field in the content. `width`: how wide the product
	// asks it to be. `word`: a long word in the three zones. `placed`: a control placed in the content.
	// `shut`: the product starts with it closed. `box`: in place of the desktop, a box 400 high that is a `block`, or a `column` with
	// something over the panel; `boxed` is how wide it is
	let { theme = 'light', head = '', foot = '', lines = '2', field = '', width = '', word = '', placed = '', shut = '', box = '', boxed = '600' }: { theme?: string; head?: string; foot?: string; lines?: string; field?: string; width?: string; word?: string; placed?: string; shut?: string; box?: string; boxed?: string } = $props();
	const groups = [{ name: 'General', items: [{ href: '#a', label: 'Inicio', icon: 'M200-200h560v-560H200v560Z' }] }];
	const account = { href: '#d', label: 'Tu cuenta', icon: 'M200-200h560v-560H200v560Z' };
	let open = $state(!shut);
	let more = $state(0);
</script>

{#snippet nav()}
	<SideNav label="Principal" name="Nombre" plan="Plan" {groups} {account} collapseLabel="Plegar el menú" expandLabel="Abrir el menú" storageKey="fixture-panel-zones-nav" />
{/snippet}
{#snippet top()}
	<div id="head" style="display:flex;align-items:center;gap:4px">
		<h2 style="flex:1;min-width:0">{word || 'Elemento uno'}</h2>
		<button type="button" id="close" onclick={() => (open = false)}>Cerrar</button>
	</div>
{/snippet}
{#snippet bottom()}
	{#if foot === 'decide'}
		<div id="foot" class="t-decide"><button type="button" class="t-btn t-btn--secondary">Rechazar</button><button type="button" class="t-btn t-btn--primary">Aceptar</button></div>
	{:else}
		<div id="foot">{#if word}<p id="footword" style="margin:0">{word}</p>{/if}<button type="button" id="save" class="t-btn t-btn--primary">Guardar</button></div>
	{/if}
{/snippet}
{#snippet panel()}
	<SidePanel bind:open label="Detalle del elemento uno" width={width ? Number(width) : undefined} header={head === 'none' ? undefined : top} footer={foot === 'none' ? undefined : bottom}>
		{#if placed}<button type="button" id="placed" style="position:absolute;right:24px;top:40px">Fijo</button>{/if}
		{#if field}<input id="field" aria-label="Nota" />{/if}
		{#if word}<p id="word" style="margin:0">{word}</p>{/if}
		{#each Array.from({ length: Number(lines) + more }, (_, at) => at) as at (at)}<p class="line" style="margin:0">Línea {at + 1}</p>{/each}
	</SidePanel>
{/snippet}

<div class="telar" data-theme={theme} style="width:100vw;height:100vh">
	{#if box}
		<div id="box" style="width:{boxed}px;height:400px;{box === 'column' ? 'display:flex;flex-direction:column' : ''}">
			{#if box === 'column'}<p id="over" style="flex:none;margin:0;height:60px">Arriba</p>{/if}
			{@render panel()}
		</div>
	{:else}
		<DesktopShell title="Elementos" {nav} {panel}>
			<div>
				<button type="button" id="open" onclick={() => (open = true)}>Abrir</button>
				<button type="button" id="more" onclick={() => (more = 80)}>Más texto</button>
			</div>
		</DesktopShell>
	{/if}
</div>
