<script lang="ts">
	// `width` is the one of the place the figures are in, not the one of the window
	let { theme = 'light', width = '358' }: { theme?: string; width?: string } = $props();

	const long = '$1,250,000.00';
	const lists: Record<string, [name: string, value: string][]> = {
		one: [['Registros', '86']],
		two: [['Abiertas', '24'], ['Cerradas', '310']],
		three: [['Personas', '128'], ['Hoy', '14'], ['Completas', '9']],
		'long-two': [['Efectivo', long], ['Tarjeta', long]],
		'long-three': [['Efectivo', long], ['Tarjeta', long], ['Por cobrar', long]],
		four: [['Visitas', '1,204'], ['Registros', '86'], ['Activos', '52'], ['Bajas', '3']],
		'long-four': [['Efectivo', long], ['Tarjeta', long], ['Por cobrar', long], ['Total', long]]
	};
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;box-sizing:content-box;width:{width}px;display:flex;flex-direction:column;gap:24px">
	{#each Object.entries(lists) as [id, figures] (id)}
		<dl {id} class="t-figs" style={id === 'long-four' ? '--t-figs-line:720px' : undefined}>
			{#each figures as [name, value] (name)}<div><dt>{name}</dt><dd>{value}</dd></div>{/each}
		</dl>
	{/each}
	<!-- The class alone, as a product writes it, with no width measured -->
	<dl id="bare-four" class="t-figs">
		{#each lists.four as [name, value] (name)}<div><dt>{name}</dt><dd>{value}</dd></div>{/each}
	</dl>
	<!-- One figure says how it changed and the other does not -->
	<dl id="change" class="t-figs">
		<div><dt>Registros</dt><dd>86</dd><dd class="t-figs-change">12 más que ayer</dd></div>
		<div><dt>Bajas</dt><dd>3</dd></div>
	</dl>
</div>
