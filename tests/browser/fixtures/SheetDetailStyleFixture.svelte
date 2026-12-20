<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();

	const close = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';
	const dot = 'M480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z';
	/** A detail sheet for each tone of a status, and an edit sheet without the modifier to compare its space. */
	const sheets = [
		{ id: 'warning', tone: 'warning', label: 'En proceso', detail: true },
		{ id: 'success', tone: 'success', label: 'Lista', detail: true },
		{ id: 'danger', tone: 'danger', label: 'Rechazada', detail: true },
		{ id: 'edit', detail: false }
	];
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);display:flex;flex-direction:column;gap:24px">
	{#each sheets as sheet (sheet.id)}
		<div class={['t-sheet', sheet.detail && 't-sheet--detail']} id={sheet.id} style="position:relative">
			<div class="t-sheet-head">
				<button type="button" class="t-iconbtn" aria-label="Cerrar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={close} /></svg></button>
				<div>
					<h4>Solicitud 4QX2</h4>
					{#if sheet.tone}
						<span class="t-sheet-sub"><span class="t-badge t-badge--{sheet.tone} t-badge--plain"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={dot} /></svg>{sheet.label}</span><span>· En persona · 10:42</span></span>
					{:else}
						<span>10:42</span>
					{/if}
				</div>
				<span></span>
			</div>
			<div class="body">
				<p class="block" style="margin:0">Primer bloque</p>
				<p class="block" style="margin:0">Segundo bloque</p>
				<div class="t-decide"><button type="button" class="t-btn t-btn--secondary">Rechazar</button><button type="button" class="t-btn t-btn--primary">Aceptar</button></div>
			</div>
		</div>
	{/each}
</div>
