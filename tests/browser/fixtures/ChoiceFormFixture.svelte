<script lang="ts">
	import Choice from '../../../components/Choice/Choice.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	const deliveries = [
		{ value: 'pickup', label: 'Recoger', detail: 'Hoy mismo.' },
		{ value: 'point', label: 'Punto de entrega', detail: 'Sin servicio en tu zona.', disabled: true },
		{ value: 'home', label: 'A domicilio', detail: 'De 2 a 3 días.' }
	];
	let delivery = $state<string | null>('pickup');
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:360px;padding:16px">
	<form id="form" method="post" action="/save" style="display:flex;flex-direction:column;gap:24px">
		<div id="delivery"><Choice label="Entrega" options={deliveries} name="entrega" help="Te avisamos cuando esté listo." bind:value={delivery} /></div>
		<button type="submit" class="t-btn" id="send">Guardar</button>
	</form>
	<output id="value">{JSON.stringify([delivery])}</output>
</div>
