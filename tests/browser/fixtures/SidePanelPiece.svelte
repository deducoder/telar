<script lang="ts">
	import DesktopShell from '../../../components/DesktopShell/DesktopShell.svelte';
	import SideNav from '../../../components/SideNav/SideNav.svelte';
	import SidePanel from '../../../components/SidePanel/SidePanel.svelte';

	// The detail of an element as the gallery of SidePanel shows it, in a frame of its own width: whether it is the panel, the dialog or
	// a sheet depends on the width of the window it is in, so each state of the piece mounts this page inside an iframe.
	// `zones`: the panel with the zones of the product, in a page that gives no letter of its own.
	let { theme = 'light', view = '', badge = '', busy = '', asking = '', zones = '' }: { theme?: string; view?: string; badge?: string; busy?: string; asking?: string; zones?: string } = $props();
	const groups = [{ name: 'General', items: [{ href: '#a', label: 'Inicio', icon: 'M200-200h560v-560H200v560Z' }] }];
	const account = { href: '#d', label: 'Tu cuenta', icon: 'M200-200h560v-560H200v560Z' };
	let question = $state(!!asking);
</script>

{#snippet nav()}
	<SideNav label="Principal" name="Nombre" plan="Plan" {groups} {account} collapseLabel="Plegar el menú" expandLabel="Abrir el menú" storageKey="piece-sidepanel-nav" />
{/snippet}
{#snippet decisions()}<button class="t-btn t-btn--secondary" onclick={() => (question = true)}>Rechazar</button><button class="t-btn t-btn--primary">Aceptar</button>{/snippet}
{#snippet head()}
	<div style="display:flex;align-items:center;gap:4px">
		<h2 style="flex:1;min-width:0">Elemento 7F3K</h2>
		<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Cerrar" style="margin-block:-8px"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" /></svg></button>
	</div>
{/snippet}
{#snippet foot()}<div class="t-decide">{@render decisions()}</div>{/snippet}
{#snippet open()}
	<SidePanel label="Detalle" header={head} footer={foot}>
		{#each Array.from({ length: 12 }, (_, at) => at) as at (at)}<p>Detalle breve del elemento.</p>{/each}
	</SidePanel>
{/snippet}
{#snippet panel()}
	<SidePanel
		busy={!!busy}
		actions={decisions}
		title="Elemento 7F3K"
		time="10:41"
		label="Detalle"
		optionsLabel="Opciones"
		viewLabel="Ver en diálogo"
		panelLabel="Ver en panel"
		closeLabel="Cerrar"
		view={view === 'dialog' ? 'dialog' : 'panel'}
		onoptions={() => {}}
		confirmation={question ? { title: '¿Rechazar el elemento?', message: 'Se avisa a quien lo envió.', confirmLabel: 'Rechazar', cancelLabel: 'Volver', destructive: true, oncancel: () => (question = false), onconfirm: () => (question = false) } : undefined}
	>
		{#snippet status()}{#if badge}<span class="t-badge t-badge--warning">Quedan 12 min</span>{/if}{/snippet}
		<p>Detalle breve del elemento.</p>
		<p>Otro detalle breve.</p>
	</SidePanel>
{/snippet}

<!-- The family and the color of the text, set on the themed box as a product does: the content of the sheet and the dialog inherits them -->
<div class="telar" data-theme={theme} style="width:100vw;height:100vh;font-family:{zones ? 'serif' : 'var(--font-text)'};color:var(--text)">
	<DesktopShell title="Elementos" {nav} panel={zones ? open : panel}>
		<div class="t-board" style="height:300px"></div>
	</DesktopShell>
</div>

<style>
	:global(body) {
		margin: 0;
	}
</style>
