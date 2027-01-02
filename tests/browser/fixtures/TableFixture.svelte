<script lang="ts">
	import AppBar from '../../../components/AppBar/AppBar.svelte';
	import Table from '../../../components/Table/Table.svelte';
	import Toolbar from '../../../components/Toolbar/Toolbar.svelte';

	/**
	 * A table of products, or a group with the sales of a day (`kind`). `lines` is how many products there are, `status` adds the column of
	 * the state, and `box` is how wide the place of the table is. With `opens` each row is a link, all but the second one, which opens nothing; with
	 * `heard` the product opens it by itself, with a link or without one. `by` and `down` are how it starts sorted, and `gap` leaves
	 * the second product with no price. `texts` writes its own in English. With `choose` its rows are
	 * chosen, those it names from the start; `#empty` is a button of the product that leaves none.
	 * `acts` is how many things can be done with them, of which the second is off, and `scrolls` puts the table in a box that scrolls. `above`
	 * and `below` are the px of page over and under it. `bar` puts an `AppBar` that stays at the top over all of it.
	 * With `loading` its data has not arrived, until the button `#arrive`; with `again` it is asked for once more while the rows are there.
	 * `why` says why it is empty when it has no rows, which `lines` at 0 gives, and the third action leaves it with none.
	 * `twice` puts another table under it, and `wide` leaves the `AppBar` as wide as the page over a table of `box` px. The page can also
	 * `only('p1 p3')`: a search of the product that leaves those rows.
	 * `filters` is by how many things it is filtered, the category and then what is left, which is no value of a row, and `with` what is chosen
	 * in them from the start: `kind=Casa`. `many` gives the category more options than are seen at once. `toolbar` puts a `Toolbar` over it with the same ones.
	 * `does` is how many things can be done with each row, of which the second one is off in the second row and the third one removes it, and
	 * with `quiet` they are seen only on the row that is pointed at. `menus` is how what it opens on a phone comes.
	 * With `takes` the second one goes off once it is done, and the third one takes the row away. `off` leaves a category that cannot be chosen, and says why, and `uncounted` does not say how many there are.
	 * `high` is the px of a place that hides what does not fit, and with `fill` the table takes that place.
	 */
	let { theme = 'light', kind = 'rows', lines = '5', status = '', box = '', title = '1', opens = '', heard = '', current = '', by = '', down = '', gap = '', texts = '', choose, acts = '0', scrolls = '', above = '0', below = '0', bar = '', loading = '', again = '', why = '', fill = '', high = '', twice = '', wide = '', filters = '', with: put = '', toolbar = '', does = '', quiet = '', menus, many = '', takes = '', off = '', uncounted = '' }: { theme?: string; kind?: 'rows' | 'group'; lines?: string; status?: string; box?: string; title?: string; opens?: string; heard?: string; current?: string; by?: string; down?: string; gap?: string; texts?: string; choose?: string; acts?: string; scrolls?: string; above?: string; below?: string; bar?: string; loading?: string; again?: string; why?: string; fill?: string; high?: string; twice?: string; wide?: string; filters?: string; with?: string; toolbar?: string; does?: string; quiet?: string; menus?: 'menu' | 'sheet'; many?: string; takes?: string; off?: string; uncounted?: string } = $props();

	let said = $state('');
	// svelte-ignore state_referenced_locally
	let waiting = $state(!!loading);
	let gone = $state(false);
	// What a product changes while the page is open
	let found = $state<string[]>();
	// svelte-ignore state_referenced_locally
	let renewing = $state(!!again);
	let paused = $state<string[]>([]);
	let removed = $state<string[]>([]);
	$effect(() => void Object.assign(window, { empty: (now: boolean) => void (gone = now), only: (ids?: string) => void (found = ids?.split(' ')), renew: (now: boolean) => void (renewing = now), pause: (id: string) => void (paused = [...paused, id]) }));
	// svelte-ignore state_referenced_locally
	let sort = $state(by ? { by, down: !!down } : undefined);
	// svelte-ignore state_referenced_locally
	let chosen = $state(choose === undefined ? undefined : choose.split(' ').filter((id) => id.startsWith('p') || id.startsWith('v')));
	// svelte-ignore state_referenced_locally
	let asked = $state<Record<string, string | null>>(Object.fromEntries(put.split(' ').filter(Boolean).map((one) => one.split('='))));
	const same = (...names: string[]) => names.map((name) => ({ value: name, label: name }));
	const ways = $derived(
		(kind === 'group'
			? [{ key: 'pay', label: 'Pago', all: 'Todos los pagos', options: same('Efectivo', 'Tarjeta') }, { key: 'state', label: 'Estado', all: 'Todos los estados', options: same('Cobrada', 'Rechazada') }]
			: [
					{ key: 'kind', label: 'Categoría', all: 'Todas las categorías', options: same('Cocina', 'Ropa', 'Papelería', 'Casa', ...(many ? ['Baño', 'Jardín', 'Juguetes'] : [])).map((one) => (off && one.value === 'Ropa' ? { ...one, disabled: true, detail: 'Sin productos' } : one)) },
					{ key: 'stock', label: 'Existencias', all: 'Con o sin existencias', options: [{ value: 'some', label: 'Con existencias' }, { value: 'none', label: 'Agotado' }], of: (row: { left?: number }) => (row.left ? 'some' : 'none') }
				]
		).slice(0, Number(filters))
	);
	const ICON = 'M200-200v-560h560v560H200Z';
	const actions = $derived(
		['Exportar', 'Pausar', 'Cambiar precio', 'Duplicar', 'Archivar'].slice(0, Number(acts)).map((label, at) => ({ label, icon: ICON, disabled: at === 1, onclick: () => ((said = `${label} ${chosen?.join(' ')}`), at === 2 && ((chosen = []), (gone = !!why))) }))
	);
	const each = $derived((row: { id: string; name: string }) => ['Editar', 'Pausar', 'Quitar'].slice(0, Number(does)).map((label, at) => ({ label, icon: ICON, disabled: at === 1 && (row.id.endsWith('2') || paused.includes(row.id)), danger: at === 2, onclick: () => ((said = `${label} ${row.name}`), takes && (at === 1 ? (paused = [...paused, row.id]) : at === 2 && (removed = [...removed, row.id]))) })));
	const open = $derived({
		...(does ? { rowActions: each, quiet: !!quiet } : {}),
		...(menus ? { menus } : {}),
		href: opens ? (row: { id: string }) => (row.id.endsWith('2') ? undefined : `#${row.id}`) : undefined,
		onopen: heard ? (row: { name: string }) => (said = row.name) : undefined,
		current: current || undefined,
		fill: !!fill,
		filters: filters ? ways : undefined,
		actions,
		loading: waiting || renewing,
		empty: why ? nothing : undefined,
		texts: texts ? { sort: 'Sort' } : undefined
	});
	const money = (value?: number) => (value === undefined ? 'Sin precio' : `$${value.toLocaleString('en-US')}`);
	const NAMES = ['Taza de barro', 'Rebozo de algodón', 'Libreta cosida', 'Lámpara de palma', 'Mantel bordado'];
	const KINDS = ['Cocina', 'Ropa', 'Papelería', 'Casa', 'Casa'];
	const LEFT = [24, 3, 41, 0, 9];
	const PRICES = [180, 950, 120, 1450, 780];
	const STATES = [
		{ status: 'done', label: 'Disponible' },
		{ status: 'attention', label: 'Quedan pocas' },
		{ status: 'done', label: 'Disponible' },
		{ status: 'paused', label: 'En pausa' },
		{ status: 'done', label: 'Disponible' }
	] as const;
	const products = $derived(
		Array.from({ length: Number(lines) }, (_, at) => ({ id: `p${at + 1}`, name: NAMES[at % 5] + (at < 5 ? '' : ` ${at + 1}`), kind: KINDS[at % 5], left: LEFT[at % 5], price: gap && at === 1 ? undefined : PRICES[at % 5] + Math.floor(at / 5), state: STATES[at % 5] })).filter((one) => (!found || found.includes(one.id)) && !removed.includes(one.id))
	);
	const sales = [
		{ id: 'v1', name: 'Venta 1042', at: new Date(2026, 11, 30, 9, 12), pay: 'Efectivo', total: 180, state: { status: 'done', label: 'Cobrada' } },
		{ id: 'v2', name: 'Venta 1043', at: new Date(2026, 11, 30, 10, 40), pay: 'Tarjeta', total: 240, state: { status: 'done', label: 'Cobrada' } },
		{ id: 'v3', name: 'Venta 1044', at: new Date(2026, 11, 30, 13, 5), pay: 'Tarjeta', total: 780, state: { status: 'failed', label: 'Rechazada' } }
	] as const;
	const state = $derived(status ? [{ key: 'state', label: 'Estado', type: 'status' as const }] : []);
	const productColumns = $derived([
		{ key: 'name', label: 'Producto' },
		{ key: 'kind', label: 'Categoría' },
		{ key: 'left', label: 'Existencias', format: (value: number) => `${value} piezas` },
		{ key: 'price', label: 'Precio', type: 'number' as const, format: money },
		...state
	]);
	const saleColumns = $derived([
		{ key: 'name', label: 'Transacción' },
		{ key: 'at', label: 'Hora', format: (value: Date) => `${value.getHours()}:${String(value.getMinutes()).padStart(2, '0')}` },
		{ key: 'pay', label: 'Pago' },
		{ key: 'total', label: 'Monto', type: 'number' as const, format: money },
		...state
	]);
</script>

{#snippet nothing()}
	<div class="t-empty">
		<h4>Aún no hay productos</h4>
		<p>Agrega el primero para empezar a vender.</p>
		<button type="button" class="t-btn t-btn--secondary t-btn--small">Agregar producto</button>
	</div>
{/snippet}

<div class="telar" data-theme={theme} data-said={said} data-chosen={chosen?.join(' ')} data-asked={JSON.stringify(asked)} data-sort={sort && `${sort.by}${sort.down ? ' down' : ''}`}>
	<div id="place" style="padding:16px;box-sizing:border-box;{box && !wide ? `width:${box}px;` : ''}{scrolls ? 'height:400px;overflow-y:auto' : ''}{high ? `height:${high}px;overflow:hidden;display:flex;flex-direction:column` : ''}">
		{#if bar}<AppBar title="Inventario" sticky back={{ href: '#inicio', label: 'Regresar a Inicio' }} actions={[{ label: 'Buscar', icon: ICON }, { label: 'Agregar', icon: ICON }]} />{/if}
		<div style="height:{above}px"></div>
		<div style:display={wide ? undefined : 'contents'} style:width={wide && `${box}px`}>
		{#if toolbar}<Toolbar searchLabel="Buscar producto" filters={ways} bind:chosen={asked} />{/if}
		{#if kind === 'group'}
			<Table {...open} bind:sort bind:selected={chosen} bind:chosen={asked} {kind} title={title ? 'Transacciones' : undefined} label="Transacciones de hoy" columns={saleColumns} rows={waiting || gone || lines === '0' ? [] : [...sales]} total={{ label: 'Cobrado', value: filters ? (left) => money(left.reduce((sum, one) => sum + one.total, 0)) : '$420' }} />
		{:else}
			<Table {...open} bind:sort bind:selected={chosen} bind:chosen={asked} title={title ? 'Productos' : undefined} label="Productos a la venta" count={uncounted ? undefined : `${lines} en total`} columns={productColumns} rows={waiting || gone ? [] : products} />
		{/if}
		</div>
		{#if twice}<div style="height:600px"></div><Table {...open} title="Otros productos" columns={productColumns} rows={products} />{/if}
		<div style="height:{below}px"></div>
	</div>
	{#if loading}<button id="arrive" type="button" onclick={() => (waiting = false)}>Llegar</button>{/if}
	{#if chosen}<button id="empty" type="button" onclick={() => (chosen = [])}>Ninguna</button>{/if}
</div>
