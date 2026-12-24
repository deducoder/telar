<script lang="ts">
	import Choice from '../../../components/Choice/Choice.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	const deliveries = [
		{ value: 'pickup', label: 'Recoger', detail: 'Hoy mismo.' },
		{ value: 'point', label: 'Punto de entrega', detail: 'Sin servicio en tu zona.', disabled: true },
		{ value: 'home', label: 'A domicilio', detail: 'De 2 a 3 días.' }
	];
	const notices = [
		{ value: 'mail', label: 'Correo' },
		{ value: 'text', label: 'Mensaje de texto', disabled: true },
		{ value: 'call', label: 'Llamada' },
		{ value: 'visit', label: 'Visita' }
	];
	let delivery = $state<string | null>('pickup');
	let notice = $state(['visit']);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:360px;padding:16px">
	<form id="form" method="post" action="/save" style="display:flex;flex-direction:column;gap:24px">
		<div id="delivery"><Choice label="Entrega" options={deliveries} name="entrega" help="Te avisamos cuando esté listo." bind:value={delivery} /></div>
		<div id="notices"><Choice label="Avisos" options={notices} multiple all="Todos" name="avisos" bind:value={notice} /></div>
		<button type="submit" class="t-btn" id="send">Guardar</button>
	</form>
	<output id="value">{JSON.stringify([delivery, notice])}</output>
</div>
