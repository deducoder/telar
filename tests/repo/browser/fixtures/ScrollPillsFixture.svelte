<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();

	const sections = ['Todo', 'Destacados', 'Temporada', 'Paquetes', 'Sección uno', 'Sección dos', 'Sección tres'];
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:24px 16px;display:flex;flex-direction:column;gap:24px">
	<div class="t-pills--scroll" id="many" role="group" aria-label="Secciones">
		{#each sections as section, index (section)}<button class="t-pill" type="button" aria-pressed={index === 0}>{section}</button>{/each}
	</div>
	<div class="t-pills--scroll" id="few" role="group" aria-label="Estado">
		<button class="t-pill" type="button" aria-pressed="true">Todos</button>
		<button class="t-pill" type="button" aria-pressed="false">Activos</button>
	</div>
	<div id="filter" style="display:flex;flex-direction:column;gap:24px">
		<div class="t-seg" role="group" aria-label="Vista">
			<button type="button" aria-pressed="true">Hoy</button>
			<button type="button" aria-pressed="false">Semana</button>
		</div>
		<div class="t-pills--scroll" role="group" aria-label="Filtro">
			{#each sections as section, index (section)}<button class="t-pill" type="button" aria-pressed={index === 2}>{section}</button>{/each}
		</div>
	</div>
</div>
