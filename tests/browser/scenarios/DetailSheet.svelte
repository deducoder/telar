<script lang="ts" module>
	export const device = {
		title: 'Detail sheet',
		note: 'Detalle de un elemento como hoja, con las decisiones al final',
		steps: [
			'Toca la tarjeta Solicitud 7F3K: su detalle sube como hoja a media altura, con la X a la izquierda, el título y la hora al centro, sin check, sin menú y sin nada a la derecha. En tableta el detalle es un diálogo y en computadora, un panel.',
			'Desliza la hoja hacia arriba: se expande como cualquier hoja. Rechazar y Aceptar van al final del contenido, en dos columnas, y se desplazan con él; nada queda fijo abajo.',
			'Toca Rechazar: un diálogo aparece encima de la hoja. Toca Volver: la hoja sigue como estaba.',
			'Toca Aceptar: pasados 300 ms muestra Aceptando; mientras tanto Rechazar, la X, Escape y deslizar hacia abajo no responden. Al terminar la hoja se cierra, la tarjeta sale de Nuevas y un toast lo confirma.',
			'Abre la solicitud 4MA1 (una sola acción, Lista): la acción va al final a todo el ancho.',
			'Toca el ⋮ de la tarjeta 4MA1: se abre una hoja con Compartir, Imprimir comprobante, Ver historial y, separado, Cancelar solicitud, que pide confirmar. La tarjeta 2HC5 no tiene opciones y no lleva ⋮.'
		]
	};
</script>

<script lang="ts">
	import { MediaQuery } from 'svelte/reactivity';
	import Badge from '../../../components/Badge/Badge.svelte';
	import Board from '../../../components/Board/Board.svelte';
	import Button from '../../../components/Button/Button.svelte';
	import Card from '../../../components/Card/Card.svelte';
	import DesktopShell from '../../../components/DesktopShell/DesktopShell.svelte';
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import Question from '../fixtures/Question.svelte';
	import Menu from '../../../components/Menu/Menu.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';
	import SideNav from '../../../components/SideNav/SideNav.svelte';
	import SidePanel from '../../../components/SidePanel/SidePanel.svelte';
	import { product } from '../product';
	import Toast from '../../../components/Toast/Toast.svelte';

	// A list of elements as a product composes it (09b Detail sheet): the card opens its detail, in the piece the product chooses for
	// each window: a Sheet on a phone, a Dialog on a tablet and a SidePanel on a computer. It ends with its decisions, the options live in the menu of the card, what is decided leaves its column and a toast says so.
	// `wait` is how long a decision takes, in milliseconds, for a person who tries it; with `held` it takes until the test answers
	let { theme = 'light', wait = '900' }: { theme?: string; wait?: string } = $props();

	interface Item {
		id: string;
		time: string;
		summary: string;
		total: string;
		help: string;
		column: 'new' | 'doing';
		options: boolean;
		lines: { amount: string; name: string; note: string }[];
	}

	let items = $state<Item[]>([
		{ id: '7F3K', time: '10:41 · hace 2 min', summary: '2 × Elemento uno, 1 × Elemento dos', total: '$145.00', help: 'Espera que aceptes', column: 'new', options: true, lines: [{ amount: '2 ×', name: 'Elemento uno', note: 'Sin cebolla' }, { amount: '1 ×', name: 'Elemento dos', note: 'Detalle breve' }] },
		{ id: '2HC5', time: '10:45 · ahora', summary: '1 × Elemento cuatro, 1 × Elemento cinco', total: '$110.00', help: 'Espera que aceptes', column: 'new', options: false, lines: [{ amount: '1 ×', name: 'Elemento cuatro', note: 'Detalle breve' }, { amount: '1 ×', name: 'Elemento cinco', note: 'Con una nota más larga que ocupa dos líneas en el teléfono' }, { amount: '2 ×', name: 'Elemento seis', note: 'Detalle breve' }, { amount: '1 ×', name: 'Elemento siete', note: 'Detalle breve' }, { amount: '1 ×', name: 'Elemento ocho', note: 'Detalle breve' }, { amount: '3 ×', name: 'Elemento nueve', note: 'Detalle breve' }, { amount: '1 ×', name: 'Elemento diez', note: 'Detalle breve' }, { amount: '2 ×', name: 'Elemento once', note: 'Detalle breve' }, { amount: '1 ×', name: 'Elemento doce', note: 'Detalle breve' }] },
		{ id: '4MA1', time: '10:30 · hace 13 min', summary: '1 × Elemento seis, 2 × Elemento siete', total: '$160.00', help: 'Paga al recibir', column: 'doing', options: true, lines: [{ amount: '1 ×', name: 'Elemento seis', note: 'Detalle breve' }, { amount: '2 ×', name: 'Elemento siete', note: 'Detalle breve' }] }
	]);
	let selected = $state<string>();
	// The elements whose decision is running: each one locks only itself.
	let running = $state<string[]>([]);
	const busy = (id: string) => running.includes(id);
	let detailOpen = $state(true);
	// The detail of an element that was decided stays mounted while its sheet leaves.
	let leaving = $state<Item>();
	let asking = $state<string>();
	let cancelling = $state<string>();
	// The element whose options show in the sheet of a phone; a wide window has them in a menu. The product chooses which one it mounts
	let target = $state<Item>();
	let acting = $state(false);
	const wide = new MediaQuery('min-width: 1024px');
	const tablet = new MediaQuery('min-width: 600px');
	let toast = $state<{ id: number; tone: 'success' | 'info' | 'danger'; text: string } | null>(null);
	let column = $state('new');

	const groups = [{ name: 'General', items: [{ href: '#a', label: 'Solicitudes', icon: 'M200-200h560v-560H200v560Z' }] }];
	const account = { href: '#d', label: 'Tu cuenta', icon: 'M200-200h560v-560H200v560Z' };
	const columns = $derived([
		{ key: 'new', title: 'Nuevas', count: items.filter((item) => item.column === 'new').length },
		{ key: 'doing', title: 'En curso', count: items.filter((item) => item.column === 'doing').length }
	]);
	const current = $derived(items.find((item) => item.id === selected));
	const shown = $derived(current ?? leaving);

	const OPTIONS = 'M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z';
	const SHARE = 'M240-80q-33 0-56.5-23.5T160-160v-400q0-33 23.5-56.5T240-640h120v80H240v400h480v-400H600v-80h120q33 0 56.5 23.5T800-560v400q0 33-23.5 56.5T720-80H240Zm200-240v-447l-64 64-56-57 160-160 160 160-56 57-64-64v447h-80Z';
	const PRINT = 'M640-640v-120H320v120h-80v-200h480v200h-80Zm-480 80h640-640Zm560 100q17 0 28.5-11.5T760-500q0-17-11.5-28.5T720-540q-17 0-28.5 11.5T680-500q0 17 11.5 28.5T720-460Zm-80 260v-160H320v160h320Zm80 80H240v-160H80v-240q0-51 35-85.5t85-34.5h560q51 0 85.5 34.5T880-520v240H720v160Zm80-240v-160q0-17-11.5-28.5T760-560H200q-17 0-28.5 11.5T160-520v160h80v-80h480v80h80Z';
	const HISTORY = 'M480-120q-138 0-240.5-91.5T122-440h82q14 104 92.5 172T480-200q117 0 198.5-81.5T760-480q0-117-81.5-198.5T480-760q-69 0-129 32t-101 88h110v80H120v-240h80v94q51-64 124.5-99T480-840q75 0 140.5 28.5t114 77q48.5 48.5 77 114T840-480q0 75-28.5 140.5t-77 114q-48.5 48.5-114 77T480-120Zm112-192L440-464v-216h80v184l128 128-56 56Z';
	const CLOSE = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';
	const CANCEL = 'm336-280 144-144 144 144 56-56-144-144 144-144-56-56-144 144-144-144-56 56 144 144-144 144 56 56ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z';
	const choices = [
		{ value: 'share', label: 'Compartir', icon: SHARE },
		{ value: 'print', label: 'Imprimir comprobante', icon: PRINT },
		{ value: 'history', label: 'Ver historial', icon: HISTORY },
		{ value: 'cancel', label: 'Cancelar solicitud', icon: CANCEL, danger: true, separated: true }
	];

	const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

	/** The detail of the element that was decided closes with its exit; the detail of another element is left alone. */
	function closeDetail(id: string) {
		if (selected !== id) return;
		leaving = items.find((item) => item.id === id);
		detailOpen = false;
		selected = undefined;
		setTimeout(() => (leaving = undefined), 400);
	}

	function select(id: string) {
		leaving = undefined;
		detailOpen = true;
		selected = id;
	}

	/** The person closes the detail, which waits while its decision runs. */
	function shut() {
		if (shown && busy(shown.id)) return;
		detailOpen = false;
		selected = undefined;
	}

	function leave(id: string, text: string) {
		closeDetail(id);
		items = items.filter((item) => item.id !== id);
		toast = { id: Date.now(), tone: 'success', text };
	}

	/** Accepting takes a moment; while it lasts that element answers to nothing else. */
	async function accept(item: Item) {
		if (busy(item.id)) return;
		running.push(item.id);
		await (wait === 'held' ? product() : pause(Number(wait)));
		running = running.filter((id) => id !== item.id);
		// The element may have gone while it waited.
		if (!items.includes(item)) return;
		if (item.column === 'new') {
			closeDetail(item.id);
			item.column = 'doing';
			toast = { id: Date.now(), tone: 'success', text: `Aceptaste la solicitud ${item.id}` };
		} else leave(item.id, `Marcaste lista la solicitud ${item.id}`);
	}

	function reject(item: Item) {
		asking = undefined;
		leave(item.id, `Rechazaste la solicitud ${item.id}`);
	}

	function act(value: string) {
		acting = false;
		choose(target!, value);
	}

	function choose(item: Item, value: string) {
		if (busy(item.id)) return;
		if (value === 'cancel') cancelling = item.id;
		else toast = { id: Date.now(), tone: 'info', text: `${choices.find((option) => option.value === value)!.label}: solicitud ${item.id}` };
	}
</script>

{#snippet dots()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={OPTIONS} /></svg>{/snippet}

{#snippet nav()}
	<SideNav label="Principal" name="Nombre" plan="Plan" {groups} {account} collapseLabel="Plegar el menú" expandLabel="Abrir el menú" storageKey="scenario-detail-nav" />
{/snippet}

{#snippet decisions(item: Item)}
	{#if item.column === 'new'}
		<!-- The decision that is not running does not answer while the other one ends. -->
		<button type="button" class="t-btn t-btn--secondary" aria-disabled={busy(item.id) ? 'true' : undefined} onclick={() => !busy(item.id) && (asking = item.id)}>Rechazar</button>
		<Button busy={busy(item.id)} busyLabel="Aceptando" onclick={() => accept(item)}>Aceptar</Button>
	{:else}
		<Button busy={busy(item.id)} busyLabel="Marcando" onclick={() => accept(item)}>Lista</Button>
	{/if}
{/snippet}

{#snippet cards(key: string)}
	{#each items.filter((item) => item.column === key) as item (item.id)}
		<Card title="Solicitud {item.id}" detail={item.time} current={selected === item.id} onopen={() => select(item.id)}>
			{#snippet options()}
				{#if item.options}
					{#if wide.current}
						<Menu items={choices} label="Opciones de la solicitud {item.id}" triggerClass="t-iconbtn t-iconbtn--plain" trigger={dots} onselect={(value) => choose(item, value)} />
					{:else}
						<button type="button" class="t-iconbtn t-iconbtn--plain" aria-haspopup="dialog" aria-label="Opciones de la solicitud {item.id}" onclick={() => { target = item; acting = true; }}>{@render dots()}</button>
					{/if}
				{/if}
			{/snippet}
			<p>{item.summary}</p>
			<div class="t-total"><div><span>Total</span><small>{item.help}</small></div><span>{item.total}</span></div>
			{#snippet actions()}{@render decisions(item)}{/snippet}
		</Card>
	{/each}
{/snippet}

{#snippet closeButton(item: Item)}
	<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Cerrar" aria-disabled={busy(item.id) ? 'true' : undefined} onclick={shut}>
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CLOSE} /></svg>
	</button>
{/snippet}

{#snippet about(item: Item)}
	<p class="about"><Badge status="attention" label="Quedan 12 min" plain /><span>{item.time}</span></p>
{/snippet}

{#snippet sheetHead()}
	{#if shown}
		<div class="sheet-head">
			{@render closeButton(shown)}
			<div><h2>Solicitud {shown.id}</h2>{@render about(shown)}</div>
		</div>
	{/if}
{/snippet}

{#snippet head()}
	{#if shown}
		<div class="head">
			<div><h2>Solicitud {shown.id}</h2>{@render about(shown)}</div>
			{@render closeButton(shown)}
		</div>
	{/if}
{/snippet}

{#snippet content(item: Item)}
	<div class="detail">
		<div class="t-items">
			{#each item.lines as line (line.name)}
				<div class="t-item"><i>{line.amount}</i><span>{line.name}<small>{line.note}</small></span></div>
			{/each}
		</div>
		<div class="t-total"><div><span>Total</span><small>{item.help}</small></div><span>{item.total}</span></div>
	</div>
{/snippet}

{#snippet foot()}{#if shown}<div class="t-decide">{@render decisions(shown)}</div>{/if}{/snippet}

{#snippet panel()}
	{#if shown}<SidePanel open={detailOpen} label="Detalle de la solicitud" header={head} footer={foot}>{@render content(shown)}</SidePanel>{/if}
{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh">
	<DesktopShell title="Solicitudes" {nav} panel={shown && wide.current ? panel : undefined}>
		<Board {columns} label="Estado" bind:value={column} column={cards} />
	</DesktopShell>
	{#if shown && !wide.current}
		{@const item = shown}
		{#if tablet.current}
			<Dialog bind:open={() => detailOpen, (value) => value || shut()} label="Solicitud {item.id}" width={560} header={head} footer={foot} beforeclose={() => !busy(item.id)}>{@render content(item)}</Dialog>
		{:else}
			<!-- Its decisions close what scrolls: on a phone they are found after reading -->
			<Sheet bind:open={() => detailOpen, (value) => value || shut()} label="Solicitud {item.id}" header={sheetHead} busy={busy(item.id)}>
				{@render content(item)}
				<div class="decisions">{@render foot()}</div>
			</Sheet>
		{/if}
	{/if}
	<Sheet bind:open={acting} title="Solicitud {target?.id}" closeLabel="Cerrar">
		<div class="t-stack">
			{#each choices.slice(0, -1) as action, at (action.value)}
				<div class="t-row t-row--open">
					<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={action.icon} /></svg>
					<button type="button" class="t-row-open" data-initial={at === 0 ? '' : undefined} onclick={() => act(action.value)}>{action.label}</button>
				</div>
			{/each}
		</div>
		<Button variant="text" danger block onclick={() => act('cancel')}>Cancelar solicitud</Button>
	</Sheet>
	<!-- Rejecting asks the same from the detail and from a card, over what is open. -->
	{#if asking}
		<Question open destructive title="¿Rechazar la solicitud {asking}?" message="Le avisamos a quien la mandó." yes="Rechazar" no="Volver" onyes={() => reject(items.find((item) => item.id === asking)!)} onno={() => (asking = undefined)} />
	{/if}
	{#if cancelling}
		<Question open destructive title="¿Cancelar la solicitud {cancelling}?" message="Le avisamos a quien la mandó." yes="Cancelar solicitud" no="Volver" onyes={() => { leave(cancelling!, `Cancelaste la solicitud ${cancelling}`); cancelling = undefined; }} onno={() => (cancelling = undefined)} />
	{/if}
	<Toast {toast} ondismiss={() => (toast = null)} />
</div>

<style>
	.head {
		display: flex;
		align-items: flex-start;
		gap: 8px;
	}
	.head > div {
		flex: 1;
		min-width: 0;
	}
	.sheet-head {
		display: grid;
		grid-template-columns: 48px 1fr 48px;
		align-items: center;
		gap: 8px;
		text-align: center;
	}
	.about {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0 8px;
		margin: 0;
		color: var(--text-muted);
		font: 400 15px/22px var(--font-text);
	}
	.sheet-head .about {
		justify-content: center;
	}
	.detail {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}
	.decisions {
		margin-top: 24px;
	}
</style>
