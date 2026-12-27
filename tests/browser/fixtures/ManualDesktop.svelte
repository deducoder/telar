<script lang="ts">
	import Badge from '../../../components/Badge/Badge.svelte';
	import Board from '../../../components/Board/Board.svelte';
	import Button from '../../../components/Button/Button.svelte';
	import DesktopShell from '../../../components/DesktopShell/DesktopShell.svelte';
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import SideNav from '../../../components/SideNav/SideNav.svelte';
	import SidePanel from '../../../components/SidePanel/SidePanel.svelte';
	import TabBar from '../../../components/TabBar/TabBar.svelte';
	import { baseSet } from '../../playground/manual/icons/icons';

	// A desktop or tablet screen as the manual shows it, in an iframe of the size of the device (15c Desktop screens): `screen` says
	// which of the canvas it is. Each is DesktopShell, SideNav, Board and SidePanel as a product mounts them.
	let { theme = 'light', screen = 'board' }: { theme?: string; screen?: string } = $props();
	const icon = (name: string) => baseSet.find((one) => one.name === name)!.d;
	const groups = [
		{
			name: 'General',
			items: [
				{ href: '#inicio', label: 'Inicio', icon: icon('storefront') },
				{ href: '#solicitudes', label: 'Solicitudes', icon: icon('receipt_long'), count: 3, current: true },
				{ href: '#agenda', label: 'Agenda', icon: icon('calendar_month') }
			]
		},
		{ name: 'Catálogo', items: [{ href: '#elementos', label: 'Elementos', icon: icon('category') }, { href: '#secciones', label: 'Secciones', icon: icon('inventory_2') }] }
	];
	const account = { href: '#cuenta', label: 'Tu cuenta', icon: icon('account_circle') };
	const columns = [
		{ key: 'new', title: 'Nuevas', count: 3 },
		{ key: 'doing', title: 'En curso', count: 2 },
		{ key: 'ready', title: 'Listas', count: 2 }
	];
	const cards: Record<string, { id: string; time: string; lines: string; total: string; acts: [string, string] }[]> = {
		new: [
			{ id: '7F3K', time: '10:41 · hace 2 min', lines: '2 × Elemento uno, 1 × Elemento dos', total: '$145.00', acts: ['Rechazar', 'Aceptar'] },
			{ id: '9QW2', time: '10:43 · hace 2 min', lines: '3 × Elemento tres', total: '$180.00', acts: ['Rechazar', 'Cotizar'] },
			{ id: '2HC5', time: '10:45 · ahora', lines: '1 × Elemento cuatro, 1 × Elemento cinco', total: '$110.00', acts: ['Rechazar', 'Aceptar'] }
		],
		doing: [
			{ id: '4MA1', time: '10:30 · hace 13 min', lines: '1 × Elemento seis, 2 × Elemento siete', total: '$160.00', acts: ['', 'Lista'] },
			{ id: '5HB8', time: '10:33 · hace 10 min', lines: '2 × Elemento ocho, 1 × Elemento nueve', total: '$95.00', acts: ['', 'Lista'] }
		],
		ready: [
			{ id: '3TR7', time: '10:20 · lista hace 3 min', lines: '4 × Elemento diez, 2 × Elemento once', total: '$190.00', acts: ['', 'Entregar'] },
			{ id: '2KD4', time: '10:25 · lista hace 6 min', lines: '1 × Elemento doce', total: '$85.00', acts: ['', 'Entregar'] }
		]
	};
	let value = $state('new');
	let asking = $state(screen === 'confirm');
	// The product chooses the piece of the detail: the panel, or a dialog when it is asked to see it whole and on a tablet
	const inPanel = screen === 'panel' || screen === 'confirm';
	const inDialog = screen === 'dialog' || screen === 'tablet';
</script>

{#snippet nav()}
	<SideNav label="Principal" name="Nombre" plan="Plan" {groups} {account} collapseLabel="Plegar el menú" expandLabel="Abrir el menú" storageKey="manual-desktop-{screen}" />
{/snippet}
{#snippet column(key: string)}
	{#each cards[key] as card (card.id)}
		<div class="t-card">
			<b>Solicitud {card.id}</b>
			<span>{card.time}</span>
			<span>{card.lines}</span>
			<span>Total <b>{card.total}</b></span>
			<span class="acts">
				{#if card.acts[0]}<button type="button" class="t-btn t-btn--secondary">{card.acts[0]}</button>{/if}
				<button type="button" class="t-btn t-btn--primary">{card.acts[1]}</button>
			</span>
		</div>
	{/each}
{/snippet}
{#snippet head()}
	<div class="head">
		<h2>Solicitud 9QW2</h2>
		<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Cerrar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={icon('close')} /></svg></button>
	</div>
	<Badge status="attention" label="Quedan 12 min" plain />
{/snippet}
{#snippet content()}
	<p>Calle Uno 210, Centro</p>
	<p>Referencia breve del lugar</p>
	<div class="t-line"><span>3 × Elemento tres<small>Detalle breve</small></span></div>
{/snippet}
{#snippet foot()}
	<div class="t-decide"><button type="button" class="t-btn t-btn--secondary" onclick={() => (asking = true)}>Rechazar</button><button type="button" class="t-btn t-btn--primary">Cotizar</button></div>
{/snippet}
{#snippet panel()}<SidePanel label="Detalle" header={head} footer={foot}>{@render content()}</SidePanel>{/snippet}

<div class="telar" data-theme={theme} data-screen={screen}>
	<DesktopShell title="Solicitudes" {nav} panel={inPanel ? panel : undefined}>
		<Board {columns} label="Estado" bind:value {column} />
	</DesktopShell>
	{#if inDialog}<Dialog open label="Detalle" width={560} header={head} footer={foot}>{@render content()}</Dialog>{/if}
	<Dialog bind:open={asking} role="alertdialog" label="¿Rechazar la solicitud 9QW2?">
		{#snippet header()}<h2>¿Rechazar la solicitud 9QW2?</h2>{/snippet}
		<p style="margin:0">Le avisamos a quien la envió.</p>
		{#snippet footer()}
			<div class="t-decide">
				<Button variant="text" data-initial onclick={() => (asking = false)}>Volver</Button>
				<Button variant="destructive" onclick={() => (asking = false)}>Rechazar</Button>
			</div>
		{/snippet}
	</Dialog>
	{#if screen === 'tablet'}
		<TabBar label="Secciones" current={1} tabs={[{ href: '#inicio', label: 'Inicio', icon: icon('storefront') }, { href: '#solicitudes', label: 'Solicitudes', icon: icon('receipt_long') }, { href: '#agenda', label: 'Agenda', icon: icon('calendar_month') }, { href: '#elementos', label: 'Elementos', icon: icon('category') }]} />
	{/if}
</div>

<style>
	:global(body) {
		margin: 0;
		font-family: var(--font-text);
		color: var(--text);
	}
	.telar {
		width: 100vw;
		height: 100vh;
		overflow: hidden;
	}
	.head {
		display: flex;
		align-items: center;
		gap: 4px;
	}
	.head h2 {
		flex: 1;
		min-width: 0;
	}
	.acts {
		display: flex;
		gap: 8px;
		margin-top: 8px;
	}
</style>
