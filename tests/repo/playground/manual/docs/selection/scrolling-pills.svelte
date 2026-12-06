<script lang="ts">
	// The middle row starts slid to its end, to show the last pill at the margin.
	// Slides the row to its end the first time it overflows: on mount its styles or its fonts may not have laid it out yet.
	// The pills are watched too, because they can grow while the row keeps its size
	const toEnd = (row: HTMLElement) => {
		const watch = new ResizeObserver(() => {
			if (row.scrollWidth <= row.clientWidth) return;
			row.scrollLeft = row.scrollWidth;
			watch.disconnect();
		});
		for (const box of [row, ...row.children]) watch.observe(box);
		return () => watch.disconnect();
	};
	const sections = ['Todo', 'Destacados', 'Temporada', 'Paquetes', 'Sección uno', 'Sección dos'];
</script>

<div style="display:flex;flex-direction:column;gap:24px;max-width:390px">
	<div style="overflow:hidden;padding-inline:16px">
		<div class="t-pills--scroll" role="group" aria-label="Secciones">
			{#each sections as section, index (section)}<button class="t-pill" aria-pressed={index === 0}>{section}</button>{/each}
		</div>
	</div>
	<div style="overflow:hidden;padding-inline:16px">
		<div class="t-pills--scroll" role="group" aria-label="Secciones" {@attach toEnd}>
			{#each sections as section, index (section)}<button class="t-pill" aria-pressed={index === 0}>{section}</button>{/each}
		</div>
	</div>
	<div style="overflow:hidden;padding-inline:16px;display:flex;flex-direction:column;gap:16px">
		<div class="t-seg" role="group" aria-label="Vista">
			<button aria-pressed="true">Activos</button>
			<button aria-pressed="false">Terminados</button>
		</div>
		<div class="t-pills--scroll" role="group" aria-label="Filtro">
			{#each sections as section, index (section)}<button class="t-pill" aria-pressed={index === 1}>{section}</button>{/each}
		</div>
	</div>
</div>
