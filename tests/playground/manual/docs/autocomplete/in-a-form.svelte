<script lang="ts">
	import Autocomplete from '../../../../../components/Autocomplete/Autocomplete.svelte';
	import Button from '../../../../../components/Button/Button.svelte';
	import Field from '../../../../../components/Field/Field.svelte';

	const cities = [
		{ value: 'comitan', label: 'Comitán' },
		{ value: 'merida', label: 'Mérida' },
		{ value: 'oaxaca', label: 'Oaxaca' },
		{ value: 'puebla', label: 'Puebla' },
		{ value: 'san-juan', label: 'San Juan Chamula' },
		{ value: 'san-luis', label: 'San Luis Potosí' },
		{ value: 'tijuana', label: 'Tijuana' }
	];
	let street = $state<string | null>('Avenida Central 12');
	let city = $state<string | null>(null);
	let submitted = $state(false);
	let sent = $state('');

	function save(event: SubmitEvent) {
		event.preventDefault();
		submitted = true;
		sent = city ? `Lo que recibe el producto: ${city}` : '';
	}
</script>

<form novalidate style="display:flex;flex-direction:column;gap:24px" onsubmit={save}>
	<Field label="Calle y número" bind:value={street} />
	<Autocomplete
		label="Ciudad"
		options={cities}
		emptyLabel={(text) => `No hay ciudades con «${text}». Revisa cómo está escrita.`}
		countLabel={(count) => (count === 1 ? '1 ciudad' : `${count} ciudades`)}
		clearLabel="Quitar la ciudad"
		error={city ? undefined : 'Elige la ciudad donde vives.'}
		{submitted}
		bind:value={city}
	/>
	<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px">
		<Button type="submit">Guardar</Button>
		<p class="t-help" role="status">{sent}</p>
	</div>
</form>
