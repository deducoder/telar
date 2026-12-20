<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
	const ARROW = 'M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z';
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:flex;flex-direction:column;gap:8px">
	<div class="t-row t-row--open" id="button">
		<button type="button" class="t-row-open">Tacos al pastor<small><span class="t-row-cut">Tortilla de maíz, piña y cebolla</span><span>$85</span></small></button>
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={ARROW} /></svg>
	</div>
	<div class="t-row t-row--open" id="link">
		<a class="t-row-open" href="#tacos" onclick={(event) => event.preventDefault()}>Tacos al pastor<small><span class="t-row-cut">Tortilla de maíz, piña y cebolla</span><span>$85</span></small></a>
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={ARROW} /></svg>
	</div>
	<div class="t-row t-row--open" id="long">
		<a class="t-row-open" href="#torta" onclick={(event) => event.preventDefault()}>Torta de la casa<small><span class="t-row-cut">Pan telera, frijoles, aguacate, jitomate, cebolla morada, chiles en vinagre y queso fresco</span><span id="price">$1,250.50</span></small></a>
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={ARROW} /></svg>
	</div>
</div>
