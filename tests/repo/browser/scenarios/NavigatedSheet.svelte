<script lang="ts" module>
	export const device = {
		title: 'Navigated sheet',
		note: 'Gesto de regresar',
		steps: [
			'Desplaza la lista de pedidos hacia abajo y toca uno: su detalle se abre en una hoja.',
			'Regresa con el gesto desde el borde de la pantalla: la hoja se cierra.',
			'La lista queda en el mismo lugar donde estaba.',
			'Abre otro pedido y ciérralo con la X: la ruta también regresa.'
		]
	};
</script>

<script lang="ts">
	import Sheet from '../../../../components/Sheet.svelte';

	// An orders screen: a product closes the detail sheet when the history changes (the back gesture of the phone), and its own X goes back too.
	let { theme = 'light' }: { theme?: string } = $props();

	const customers = ['Ana Torres', 'Luis Herrera', 'María Gómez', 'Carlos Ruiz', 'Sofía Mendoza', 'Diego Navarro', 'Valeria Ortiz', 'Jorge Salinas'];
	const dishes = [
		['Café de olla', 45],
		['Pan de elote', 38],
		['Chilaquiles verdes', 95],
		['Agua de jamaica', 30],
		['Enchiladas suizas', 120]
	] as const;
	const states = [
		{ label: 'Nuevo', badge: 't-badge t-badge--accent' },
		{ label: 'En camino', badge: 't-badge' },
		{ label: 'Entregado', badge: 't-badge t-badge--muted' }
	];
	const money = (value: number) => `$${value.toFixed(2)}`;

	const orders = Array.from({ length: 40 }, (_, i) => {
		const items = [0, 1, 2].slice(0, 1 + ((i * 7) % 3)).map((n) => ({ name: dishes[(i + n) % dishes.length][0], qty: 1 + ((i + n) % 3), price: dishes[(i + n) % dishes.length][1] }));
		return { id: 1042 - i, customer: customers[i % customers.length], state: states[i < 3 ? 0 : i < 8 ? 1 : 2], items, total: items.reduce((sum, item) => sum + item.qty * item.price, 0) };
	});

	let current = $state(orders[0]);
	let open = $state(false);
	const w = window as unknown as { __open: () => void };
	function show(order: (typeof orders)[number]) {
		current = order;
		history.pushState({ sheet: true }, '', '#sheet');
		open = true;
	}
	w.__open = () => show(orders[0]);
	// The sheet goes with the route: the back gesture closes it, and closing it by hand goes back
	$effect(() => {
		const close = () => (open = false);
		window.addEventListener('popstate', close);
		return () => window.removeEventListener('popstate', close);
	});
	const leave = () => {
		if (location.hash === '#sheet') history.back();
	};
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:flex;flex-direction:column;gap:8px">
	<div class="t-sechead"><h3>Pedidos</h3></div>
	{#each orders as order (order.id)}
		<a class="t-row" href="#sheet" data-order={order.id} data-customer={order.customer} onclick={(event) => { event.preventDefault(); show(order); }}>
			<span>{order.customer}<small>Pedido #{order.id} · {money(order.total)}</small></span>
			<span class={order.state.badge}>{order.state.label}</span>
		</a>
	{/each}

	<Sheet bind:open title="Pedido #{current.id}" subtitle={current.customer} closeLabel="Cerrar" onclose={leave} onsubmit={() => history.back()}>
		<dl class="t-dl">
			{#each current.items as item (item.name)}
				<div><dt>{item.qty} × {item.name}</dt><dd>{money(item.qty * item.price)}</dd></div>
			{/each}
			<div><dt>Total</dt><dd>{money(current.total)}</dd></div>
		</dl>
		{#snippet action()}<button type="submit" class="t-btn t-btn--primary t-btn--block">Marcar como entregado</button>{/snippet}
	</Sheet>
</div>
