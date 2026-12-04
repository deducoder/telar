<script lang="ts">
	import Sheet from '../../../../components/Sheet/Sheet.svelte';

	// The case of TELAR-311 on its own, with no styles or code of a product: an extended sheet with a tall image, a text field, a
	// text area, a number field and a checkbox, over a page that is taller than the screen. It opens extended or at medium height, and a
	// section with a field of its own opens over it.
	let { theme = 'light', size: start = 'full' }: { theme?: string; size?: string } = $props();
	let open = $state(false);
	let size = $state<'half' | 'full'>('full');
	let section = $state(false);
	let name = $state('');
	let description = $state('');
	let amount = $state<number | null>(null);
	// Like a product: the check is off until something changed, and closing with changes asks first.
	const dirty = $derived(name !== '' || description !== '' || amount !== null);
	const show = (at: 'half' | 'full') => {
		size = at;
		open = true;
	};
	$effect(() => {
		if (start === 'full' || start === 'half') show(start);
	});
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px;box-sizing:border-box">
	<div style="display:flex;gap:8px">
		<button type="button" class="t-btn t-btn--secondary" id="open-full" onclick={() => show('full')}>Extendida</button>
		<button type="button" class="t-btn t-btn--secondary" id="open-half" onclick={() => show('half')}>Media altura</button>
	</div>
	{#each Array.from({ length: 40 }, (_, i) => i + 1) as line (line)}
		<p id="page-{line}">Línea {line} de la página de atrás.</p>
	{/each}
	<Sheet bind:open bind:size title="Nuevo elemento" closeLabel="Cerrar" doneLabel="Guardar" {dirty} doneDisabled={!dirty} onsubmit={() => (open = false)}>
		<div id="image" role="img" aria-label="Imagen" style="flex:none;height:360px;border-radius:var(--radius-block);background:linear-gradient(160deg,var(--surface-alt),var(--line))"></div>
		<div class="t-field">
			<label class="t-label" for="k-text">Nombre</label>
			<input id="k-text" class="t-input" autocomplete="off" placeholder="Elemento uno" bind:value={name} />
		</div>
		<div class="t-field">
			<label class="t-label" for="k-area">Descripción</label>
			<textarea id="k-area" class="t-input t-area" placeholder="Descripción breve" bind:value={description}></textarea>
		</div>
		<div class="t-field">
			<label class="t-label" for="k-number">Cantidad</label>
			<input id="k-number" class="t-input" type="number" inputmode="numeric" placeholder="0" bind:value={amount} />
		</div>
		<label class="t-choice"><input id="k-check" class="t-check" type="checkbox" /><span>Destacar</span></label>
		<button type="button" class="t-btn t-btn--secondary" id="open-section" onclick={() => (section = true)}>Detalles</button>
	</Sheet>
	<Sheet bind:open={section} section title="Detalles" closeLabel="Cerrar" backLabel="Regresar">
		<div style="flex:none;height:360px"></div>
		<div class="t-field">
			<label class="t-label" for="k-inside">Nota</label>
			<input id="k-inside" class="t-input" autocomplete="off" placeholder="Nota breve" onblur={() => ((window as unknown as { __left?: number }).__left = ((window as unknown as { __left?: number }).__left ?? 0) + 1)} />
		</div>
	</Sheet>
</div>
