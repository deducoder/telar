<script lang="ts">
	import Badge from '../../../components/Badge/Badge.svelte';
	import Button from '../../../components/Button/Button.svelte';
	import DesktopShell from '../../../components/DesktopShell/DesktopShell.svelte';
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import SideNav from '../../../components/SideNav/SideNav.svelte';
	import SidePanel from '../../../components/SidePanel/SidePanel.svelte';

	// The detail of an element as the gallery of SidePanel shows it, in a frame of the width of a computer: each state of the piece mounts
	// this page inside an iframe. `badge`: with its status in the head. `asking`: with a question over it.
	let { theme = 'light', badge = '', asking = '' }: { theme?: string; badge?: string; asking?: string } = $props();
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
	{#if badge}<Badge status="attention" label="Quedan 12 min" plain />{/if}
{/snippet}
{#snippet foot()}<div class="t-decide">{@render decisions()}</div>{/snippet}
{#snippet panel()}
	<SidePanel label="Detalle" header={head} footer={foot}>
		{#each Array.from({ length: 12 }, (_, at) => at) as at (at)}<p>Detalle breve del elemento.</p>{/each}
	</SidePanel>
{/snippet}

<!-- A page with a letter of its own: the content of the panel takes the one of Telar -->
<div class="telar" data-theme={theme} style="width:100vw;height:100vh;font-family:serif;color:var(--text)">
	<DesktopShell title="Elementos" {nav} {panel}>
		<div class="t-board" style="height:300px"></div>
	</DesktopShell>
	<Dialog bind:open={question} role="alertdialog" label="¿Rechazar el elemento?">
		{#snippet header()}<h2>¿Rechazar el elemento?</h2>{/snippet}
		<p style="margin:0">Se avisa a quien lo envió.</p>
		{#snippet footer()}
			<div class="t-decide">
				<Button variant="text" data-initial onclick={() => (question = false)}>Volver</Button>
				<Button variant="destructive" onclick={() => (question = false)}>Rechazar</Button>
			</div>
		{/snippet}
	</Dialog>
</div>

<style>
	:global(body) {
		margin: 0;
	}
</style>
