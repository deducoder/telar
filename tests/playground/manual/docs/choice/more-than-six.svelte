<script lang="ts">
	import Choice from '../../../../../components/Choice/Choice.svelte';
	import Field from '../../../../../components/Field/Field.svelte';

	const options = ['Aguascalientes', 'Colima', 'Guanajuato', 'Jalisco', 'Michoacán', 'Nayarit', 'Querétaro', 'Zacatecas'].map((name) => ({ value: name, label: name }));
	let value = $state<string[]>([]);
</script>

<div style="display:flex;flex-direction:column;gap:20px">
	<Field label="Nombre de la zona" name="zona" autocomplete="off" />
	<Choice label="Estados" name="estados" multiple placeholder="Elige los que quieras" {options} bind:value />
</div>
