<script lang="ts">
	// Rows of what was chosen, each with a button at its end to remove it, next to a link row to compare
	let { theme = 'light' }: { theme?: string } = $props();
	const CLOSE = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';
	const ARROW = 'M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z';
	let removed = $state('');
</script>

{#snippet remove(name: string, id: string)}<button type="button" class="t-iconbtn t-iconbtn--plain" id={id} aria-label="Quitar {name}" onclick={() => (removed = name)}><svg class="t-ico" width="24" height="24" viewBox="0 -960 960 960" aria-hidden="true"><path d={CLOSE} /></svg></button>{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px">
	<div class="t-group">
		<div class="t-dl">
			<a class="t-dl-row" id="link" href="#a">Horario<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={ARROW} /></svg></a>
			<div class="t-dl-row" id="one"><span>Detalle uno</span>{@render remove('Detalle uno', 'one-x')}</div>
			<div class="t-dl-row" id="long"><span>Detalledeunelementoconunnombremuylargoyunasolapalabra</span>{@render remove('el largo', 'long-x')}</div>
			<div class="t-dl-row t-dl-row--2" id="two"><span><b>Detalle dos</b><small>$35</small></span>{@render remove('Detalle dos', 'two-x')}</div>
			<div class="t-dl-row t-dl-row--2" id="two-plain"><span><b>Detalle dos</b><small>$35</small></span></div>
			<div class="t-dl-row" id="one-plain"><span>Detalle uno</span></div>
		</div>
	</div>
	<p id="removed">{removed}</p>
</div>
