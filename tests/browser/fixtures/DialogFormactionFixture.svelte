<script lang="ts">
	import Button from '../../../components/Button/Button.svelte';
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';

	// `ends`: the check of the sheet sends to formaction, calls onsubmit, or there is no check and so no form.
	// `section`: the sheet is a section over another one. `calls`: the product gives `onconfirm` too.
	// `lines`: how much content goes between the fields and the lower zone. `saving`: the sheet is busy, from the start when the
	// check sends to formaction, and from the tap on the check when it calls onsubmit.
	const { theme = 'light', ends = 'formaction', section = '', calls = '', saving = '', lines = '0', size = 'full' }: { theme?: string; lines?: string; size?: 'half' | 'full'; ends?: 'formaction' | 'onsubmit' | 'none'; section?: string; calls?: string; saving?: string } = $props();
	let under = $state(true);
	let open = $state(true);
	let saved = $state(0);
	const busy = $derived(!!saving && (ends === 'formaction' || saved > 0));
	let called = $state(0);
	let cancelled = $state(0);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	{#if section}<Sheet bind:open={under} title="Ajustes" closeLabel="Cerrar"><p>Secciones</p></Sheet>{/if}
	<Sheet
		bind:open
		section={!!section}
		title="Editar sección"
		closeLabel="Cerrar"
		{size}
		{busy}
		doneLabel={ends === 'none' ? undefined : 'Guardar'}
		formaction={ends === 'formaction' ? '/saved' : undefined}
		formmethod="post"
		onsubmit={ends === 'onsubmit' ? () => saved++ : undefined}
	>
		<div class="t-field"><label class="t-label" for="name">Nombre</label><input id="name" name="name" class="t-input" /></div>
		<div class="t-field"><label class="t-label" for="price">Precio</label><input id="price" name="price" class="t-input" required /></div>
		{#each Array.from({ length: Number(lines) }, (_, i) => i) as line (line)}<p>Línea {line + 1}</p>{/each}
		{#snippet actions()}
			<Button block variant="text" danger id="ask" popovertarget="confirm-delete">Eliminar</Button>
			<Dialog
				id="confirm-delete"
				title="¿Eliminar Sección uno?"
				message="Se elimina para siempre."
				confirmLabel="Eliminar"
				cancelLabel="Cancelar"
				destructive
				formaction="/sections/1/delete"
				onconfirm={calls ? () => called++ : undefined}
				oncancel={() => cancelled++}
			/>
		{/snippet}
	</Sheet>
	<output id="saved">{saved}</output><output id="called">{called}</output><output id="cancelled">{cancelled}</output>
</div>
