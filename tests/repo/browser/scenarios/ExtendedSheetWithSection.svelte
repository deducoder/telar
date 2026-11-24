<script lang="ts" module>
	export const device = {
		title: 'Extended sheet with section',
		note: 'Teclado y acción fija',
		steps: [
			'La hoja de Nuevo producto abre extendida: escribe en Nombre y en Precio, y desplázala.',
			'Toca la fila Envío: la sección entra por la derecha con la hoja del mismo tamaño.',
			'Toca Costo de envío: el teclado no lo tapa y la hoja lo mantiene a la vista.',
			'Cierra el teclado: la hoja regresa a su lugar sin saltar.',
			'Regresa de la sección con la flecha y revisa que Guardar siga fijo abajo.'
		]
	};
</script>

<script lang="ts">
	import Sheet from '../../../../components/Sheet.svelte';

	// A product form in an extended sheet: its shipping has a section of its own, and Guardar stays fixed below the fields.
	let { theme = 'light' }: { theme?: string } = $props();
	let open = $state(true);
	let size = $state<'half' | 'full'>('full');
	let section = $state(false);
	const categories = ['Bebidas', 'Platillos', 'Postres'];
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<Sheet bind:open bind:size title="Nuevo producto" closeLabel="Cerrar" onsubmit={() => (open = false)}>
		<div class="t-field">
			<label class="t-label" for="p-name">Nombre</label>
			<input id="p-name" class="t-input" placeholder="Café de olla" autocomplete="off" />
		</div>
		<div class="t-field">
			<label class="t-label" for="p-price">Precio</label>
			<div class="t-affix"><span class="pre">$</span><input id="p-price" class="t-input" inputmode="decimal" placeholder="0.00" /></div>
		</div>
		<div class="t-field">
			<label class="t-label" for="p-desc">Descripción</label>
			<textarea id="p-desc" class="t-input t-area" placeholder="Qué lleva y cómo se sirve"></textarea>
		</div>
		<div class="t-field" role="radiogroup" aria-label="Categoría">
			<span class="t-label">Categoría</span>
			{#each categories as category, i (category)}
				<label class="t-choice"><input class="t-radio" type="radio" name="p-category" checked={i === 0} /><span>{category}</span></label>
			{/each}
		</div>
		<div class="t-dl">
			<a id="more" class="t-dl-row" href="#envio" onclick={(event) => { event.preventDefault(); section = true; }}>
				<span>Envío</span><span class="v">Por definir</span>
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg>
			</a>
		</div>
		<div class="t-field">
			<label class="t-label" for="p-notes">Notas internas</label>
			<textarea id="p-notes" class="t-input t-area" placeholder="Solo las ve tu equipo"></textarea>
		</div>
		{#snippet action()}<button type="submit" class="t-btn t-btn--primary t-btn--block">Guardar</button>{/snippet}
	</Sheet>
	<Sheet bind:open={section} section title="Envío" closeLabel="Cerrar" backLabel="Regresar" onsubmit={() => (section = false)}>
		<div class="t-field">
			<label class="t-label" for="inside">Costo de envío</label>
			<div class="t-affix"><span class="pre">$</span><input id="inside" class="t-input" inputmode="decimal" placeholder="0.00" /></div>
		</div>
		<div class="t-field">
			<label class="t-label" for="p-eta">Tiempo de entrega</label>
			<input id="p-eta" class="t-input" placeholder="30 min" autocomplete="off" />
			<p class="t-help">Se le muestra a quien compra antes de pagar.</p>
		</div>
		{#snippet action()}<button type="submit" class="t-btn t-btn--primary t-btn--block">Listo</button>{/snippet}
	</Sheet>
</div>
