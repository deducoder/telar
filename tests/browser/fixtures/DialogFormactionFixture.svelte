<script lang="ts">
	import Button from '../../../components/Button/Button.svelte';
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';
	import SheetTaskHead from './SheetTaskHead.svelte';

	// `ends`: the form of the sheet, sent with the button of its head, goes to its action, calls onsubmit, or there is no button and so no form.
	// `section`: the sheet is a section over another one, open with it, or (`from`) opened later with a button of that sheet; a
	// section always gets `onsubmit`, since it never leaves the page: it goes back. `calls`: the product gives `onconfirm` too.
	// `lines`: how much content goes between the fields and the lower zone. `saving`: the sheet is busy, from the start when the
	// form goes to its action, from the tap on its button when it calls onsubmit, or (`fetch`) while the request that onsubmit
	// makes to /saved has no answer. `answer`: `safe` asks with an answer that is not destructive.
	const { theme = 'light', ends = 'formaction', section = '', calls = '', saving = '', answer = '', lines = '0', size = 'full' }: { theme?: string; lines?: string; size?: 'half' | 'full'; ends?: 'formaction' | 'onsubmit' | 'none'; section?: string; calls?: string; saving?: string; answer?: string } = $props();
	let under = $state(true);
	let open = $state(section !== 'from');
	let saved = $state(0);
	let pending = $state(false);
	// How the request of `fetch` is going, for the tests to read.
	let request = $state('');
	const busy = $derived(saving === 'fetch' ? pending : !!saving && (ends === 'formaction' || saved > 0));
	function save(event: SubmitEvent) {
		// The question sends the same form to an address of its own
		if (event.submitter?.hasAttribute('formaction')) return;
		event.preventDefault();
		saved++;
		if (saving !== 'fetch') {
			if (section && !saving) open = false;
			return;
		}
		pending = true;
		request = 'pending';
		void fetch('/saved', { method: 'POST', body: new FormData(event.target as HTMLFormElement) })
			.then(
				() => (request = 'answered'),
				() => (request = 'failed')
			)
			.finally(() => (pending = false));
	}
	let called = $state(0);
	let cancelled = $state(0);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	{#if section}<Sheet bind:open={under} title="Ajustes" closeLabel="Cerrar"><p>Secciones</p>{#if section === 'from'}<button type="button" id="open-section" onclick={() => (open = true)}>Editar sección</button>{/if}</Sheet>{/if}
	{#snippet fields()}
		<div class="t-field"><label class="t-label" for="name">Nombre</label><input id="name" name="name" class="t-input" /></div>
		<div class="t-field"><label class="t-label" for="price">Precio</label><input id="price" name="price" class="t-input" required /></div>
		{#each Array.from({ length: Number(lines) }, (_, i) => i) as line (line)}<p>Línea {line + 1}</p>{/each}
		<Button block variant="text" danger id="ask" popovertarget="confirm-delete">Eliminar</Button>
		<Dialog
			id="confirm-delete"
			title="¿Eliminar Sección uno?"
			message="Se elimina para siempre."
			confirmLabel="Eliminar"
			cancelLabel="Cancelar"
			destructive={answer !== 'safe'}
			formaction="/sections/1/delete"
			onconfirm={calls ? () => called++ : undefined}
			oncancel={() => cancelled++}
		/>
	{/snippet}
	<Sheet bind:open section={!!section} label="Editar sección" {size} {busy}>
		{#snippet header()}<SheetTaskHead title="Editar sección" back={!!section} close={section ? 'Regresar' : 'Cerrar'} onclose={() => (open = false)} done={ends === 'none' ? undefined : 'Guardar'} form="edit" {busy} />{/snippet}
		{#if ends === 'none'}{@render fields()}{:else}
			<form id="edit" style="display:flex;flex-direction:column;gap:16px" action={ends === 'formaction' ? '/saved' : undefined} method="post" enctype="multipart/form-data" onsubmit={ends === 'onsubmit' || section ? save : undefined}>{@render fields()}</form>
		{/if}
	</Sheet>
	<output id="saved">{saved}</output><output id="request">{request}</output><output id="called">{called}</output><output id="cancelled">{cancelled}</output>
</div>
