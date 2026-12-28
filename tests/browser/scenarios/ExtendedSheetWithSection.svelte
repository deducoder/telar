<script lang="ts" module>
	export const device = {
		title: 'Extended sheet with section',
		note: 'Teclado y check en la cabecera',
		steps: [
			'La hoja de Nuevo elemento abre extendida: escribe en Nombre y en Monto, y desplázala.',
			'Toca la fila Detalles: la sección se muestra en la misma hoja, con el mismo tamaño.',
			'Toca Monto extra: el teclado no lo tapa y la hoja lo mantiene a la vista.',
			'Cierra el teclado: la hoja regresa a su lugar sin saltar.',
			'Toca el check Listo de la sección para volver, y el check Guardar de la cabecera para guardar todo.'
		]
	};
</script>

<script lang="ts">
	import Sheet from '../../../components/Sheet/Sheet.svelte';
	import SheetTaskHead from '../fixtures/SheetTaskHead.svelte';

	// A form in an extended sheet: its details have a section of its own, and each is a form that ends with the check the product puts in its head.
	let { theme = 'light' }: { theme?: string } = $props();
	let open = $state(true);
	let size = $state<'half' | 'full'>('full');
	let section = $state(false);
	const categories = ['Elemento uno', 'Elemento dos', 'Elemento tres'];
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<Sheet bind:open bind:size label="Nuevo elemento">
		{#snippet header()}<SheetTaskHead title="Nuevo elemento" close="Cerrar" onclose={() => (open = false)} done="Guardar" form="item" />{/snippet}
		<form id="item" style="display:flex;flex-direction:column;gap:16px" onsubmit={(event) => { event.preventDefault(); open = false; }}>
		<div class="t-field">
			<label class="t-label" for="p-name">Nombre</label>
			<input id="p-name" class="t-input" placeholder="Elemento uno" autocomplete="off" />
		</div>
		<div class="t-field">
			<label class="t-label" for="p-price">Monto</label>
			<div class="t-affix"><span class="pre">$</span><input id="p-price" class="t-input" inputmode="decimal" placeholder="0.00" /></div>
		</div>
		<div class="t-field">
			<label class="t-label" for="p-desc">Descripción</label>
			<textarea id="p-desc" class="t-input t-area" placeholder="Descripción breve"></textarea>
		</div>
		<div class="t-field" role="radiogroup" aria-label="Categoría">
			<span class="t-label">Categoría</span>
			{#each categories as category, i (category)}
				<label class="t-choice"><input class="t-radio" type="radio" name="p-category" checked={i === 0} /><span>{category}</span></label>
			{/each}
		</div>
		<div class="t-dl">
			<a id="more" class="t-dl-row" href="#detalles" onclick={(event) => { event.preventDefault(); section = true; }}>
				<span>Detalles</span><span class="v">Por definir</span>
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg>
			</a>
		</div>
		<div class="t-field">
			<label class="t-label" for="p-notes">Notas internas</label>
			<textarea id="p-notes" class="t-input t-area" placeholder="Solo las ve tu equipo"></textarea>
		</div>
		</form>
	</Sheet>
	<Sheet bind:open={section} section label="Detalles">
		{#snippet header()}<SheetTaskHead title="Detalles" back close="Regresar" onclose={() => (section = false)} done="Listo" form="details" />{/snippet}
		<form id="details" style="display:flex;flex-direction:column;gap:16px" onsubmit={(event) => { event.preventDefault(); section = false; }}>
		<div class="t-field">
			<label class="t-label" for="inside">Monto extra</label>
			<div class="t-affix"><span class="pre">$</span><input id="inside" class="t-input" inputmode="decimal" placeholder="0.00" /></div>
		</div>
		<div class="t-field">
			<label class="t-label" for="p-eta">Tiempo</label>
			<input id="p-eta" class="t-input" placeholder="30 min" autocomplete="off" />
			<p class="t-help">Se muestra antes de guardar.</p>
		</div>
		</form>
	</Sheet>
</div>
