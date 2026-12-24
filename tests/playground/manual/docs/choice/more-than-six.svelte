<script lang="ts">
	import Choice from '../../../../../components/Choice/Choice.svelte';

	const options = ['Aguascalientes', 'Colima', 'Guanajuato', 'Jalisco', 'Michoacán', 'Nayarit', 'Querétaro', 'Zacatecas'].map((name) => ({ value: name, label: name }));
	let value = $state<string | null>(null);
</script>

<Choice label="Estado" {options} bind:value />
