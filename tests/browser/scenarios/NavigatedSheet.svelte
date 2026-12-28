<script lang="ts" module>
	export const device = {
		title: 'Navigated sheet',
		note: 'Gesto de regresar',
		steps: [
			'Desplaza la lista de solicitudes hacia abajo y toca una: su detalle se abre en una hoja.',
			'Regresa con el gesto desde el borde de la pantalla: la hoja se cierra.',
			'La lista queda en el mismo lugar donde estaba.',
			'Abre otra solicitud y ciérrala con la X: la ruta también regresa.'
		]
	};
</script>

<script lang="ts">
	import Button from '../../../components/Button/Button.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';

	// A requests screen: a product closes the detail sheet when the history changes (the back gesture of the phone), and its own X goes back too.
	let { theme = 'light' }: { theme?: string } = $props();

	const names = ['Elemento uno', 'Elemento dos', 'Elemento tres', 'Elemento cuatro', 'Elemento cinco', 'Elemento seis', 'Elemento siete', 'Elemento ocho'];
	const details = [
		['Detalle uno', 45],
		['Detalle dos', 38],
		['Detalle tres', 95],
		['Detalle cuatro', 30],
		['Detalle cinco', 120]
	] as const;
	const states = [
		{ label: 'Nuevo', badge: 't-badge t-badge--accent' },
		{ label: 'En proceso', badge: 't-badge' },
		{ label: 'Aprobada', badge: 't-badge t-badge--muted' }
	];
	const money = (value: number) => `$${value.toFixed(2)}`;

	const requests = Array.from({ length: 40 }, (_, i) => {
		const items = [0, 1, 2].slice(0, 1 + ((i * 7) % 3)).map((n) => ({ name: details[(i + n) % details.length][0], qty: 1 + ((i + n) % 3), price: details[(i + n) % details.length][1] }));
		return { id: 1042 - i, name: names[i % names.length], state: states[i < 3 ? 0 : i < 8 ? 1 : 2], items, total: items.reduce((sum, item) => sum + item.qty * item.price, 0) };
	});

	let current = $state(requests[0]);
	let open = $state(false);
	const w = window as unknown as { __open: () => void };
	function show(request: (typeof requests)[number]) {
		current = request;
		history.pushState({ sheet: true }, '', '#sheet');
		open = true;
	}
	w.__open = () => show(requests[0]);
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
	<div class="t-sechead"><h3>Solicitudes</h3></div>
	{#each requests as request (request.id)}
		<a class="t-row" href="#sheet" data-request={request.id} data-name={request.name} onclick={(event) => { event.preventDefault(); show(request); }}>
			<span>{request.name}<small>Solicitud #{request.id} · {money(request.total)}</small></span>
			<span class={request.state.badge}>{request.state.label}</span>
		</a>
	{/each}

	<Sheet bind:open title="Solicitud #{current.id}" closeLabel="Cerrar" onclose={leave}>
		<p class="t-help">{current.name}</p>
		<dl class="t-dl">
			{#each current.items as item (item.name)}
				<div><dt>{item.qty} × {item.name}</dt><dd>{money(item.qty * item.price)}</dd></div>
			{/each}
			<div><dt>Total</dt><dd>{money(current.total)}</dd></div>
		</dl>
		{#snippet footer()}<Button block onclick={() => history.back()}>Marcar como lista</Button>{/snippet}
	</Sheet>
</div>
