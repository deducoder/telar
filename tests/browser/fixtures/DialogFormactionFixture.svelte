<script lang="ts">
	import Button from '../../../components/Button/Button.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';
	import Question from './Question.svelte';
	import SheetTaskHead from './SheetTaskHead.svelte';

	// A question over a sheet, whose answer sends the form of the sheet to an address of its own without checking it. It is written after the sheet.
	// `ends`: the form of the sheet, sent with the button of its head, goes to its action, calls onsubmit, or there is no button and no form, and the question brings its own.
	// `section`: the sheet is a section over another one, open with it, or (`from`) opened later with a button of that sheet; a
	// section always gets `onsubmit`, since it never leaves the page: it goes back.
	// `lines`: how much content goes between the fields and the lower zone. `saving`: the sheet is busy, from the start when the
	// form goes to its action, from the tap on its button when it calls onsubmit, or (`fetch`) while the request that onsubmit
	// makes to /saved has no answer. `answer`: `safe` asks with an answer that is not destructive.
	const { theme = 'light', ends = 'formaction', section = '', saving = '', answer = '', lines = '0', size = 'full' }: { theme?: string; lines?: string; size?: 'half' | 'full'; ends?: 'formaction' | 'onsubmit' | 'none'; section?: string; saving?: string; answer?: string } = $props();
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
	let asking = $state(false);
	let cancelled = $state(0);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	{#if section}<Sheet bind:open={under} title="Ajustes" closeLabel="Cerrar"><p>Secciones</p>{#if section === 'from'}<button type="button" id="open-section" onclick={() => (open = true)}>Editar sección</button>{/if}</Sheet>{/if}
	{#snippet own()}<p style="margin:0;text-align:center">Se elimina para siempre.</p>{#if ends === 'none'}<form id="delete" method="post"></form>{/if}{/snippet}
	{#snippet fields()}
		<div class="t-field"><label class="t-label" for="name">Nombre</label><input id="name" name="name" class="t-input" /></div>
		<div class="t-field"><label class="t-label" for="price">Precio</label><input id="price" name="price" class="t-input" required /></div>
		{#each Array.from({ length: Number(lines) }, (_, i) => i) as line (line)}<p>Línea {line + 1}</p>{/each}
		<Button block variant="text" danger id="ask" onclick={() => (asking = true)}>Eliminar</Button>
	{/snippet}
	<Sheet bind:open section={!!section} label="Editar sección" {size} {busy}>
		{#snippet header()}<SheetTaskHead title="Editar sección" back={!!section} close={section ? 'Regresar' : 'Cerrar'} onclose={() => (open = false)} done={ends === 'none' ? undefined : 'Guardar'} form="edit" {busy} />{/snippet}
		{#if ends === 'none'}{@render fields()}{:else}
			<form id="edit" style="display:flex;flex-direction:column;gap:16px" action={ends === 'formaction' ? '/saved' : undefined} method="post" enctype="multipart/form-data" onsubmit={ends === 'onsubmit' || section ? save : undefined}>{@render fields()}</form>
		{/if}
	</Sheet>
	<Question
		bind:open={asking}
		title="¿Eliminar Sección uno?"
		message={own}
		yes="Eliminar"
		no="Cancelar"
		destructive={answer !== 'safe'}
		send={{ type: 'submit', form: ends === 'none' ? 'delete' : 'edit', formaction: '/sections/1/delete', formmethod: 'post', formnovalidate: true }}
		onno={() => cancelled++}
	/>
	<output id="saved">{saved}</output><output id="request">{request}</output><output id="cancelled">{cancelled}</output>
</div>
