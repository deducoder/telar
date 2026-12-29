<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Field from '../../../../../components/Field/Field.svelte';
	import RangeField from '../../../../../components/RangeField/RangeField.svelte';

	let name = $state<string | null>('Promoción de invierno');
	let dates = $state({ start: '2026-12-14', end: '2026-12-18' });
	let submitted = $state(false);
	let sent = $state('');

	function save(event: SubmitEvent) {
		event.preventDefault();
		submitted = true;
		sent = dates.start <= dates.end ? `Lo que recibe el producto: ${dates.start || 'nada'} y ${dates.end || 'nada'}` : '';
	}
</script>

<form novalidate style="display:flex;flex-direction:column;gap:24px" onsubmit={save}>
	<Field label="Nombre de la promoción" bind:value={name} />
	<RangeField label="Vigencia" help="Los días en que se puede usar." type="date" bind:start={dates.start} bind:end={dates.end} startLabel="Inicio" endLabel="Fin" separator="a" error="El fin no puede ir antes del inicio." {submitted} />
	<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px">
		<Button type="submit">Guardar</Button>
		<p class="t-help" role="status">{sent}</p>
	</div>
</form>
