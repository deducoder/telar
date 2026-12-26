<script lang="ts">
	import Choice from '../../../../../components/Choice/Choice.svelte';

	let value = $state<string | null>('recoger');
</script>

<Choice
	label="Entrega"
	help="Puedes cambiarla después."
	options={[
		{ value: 'recoger', label: 'Recoger', detail: 'Hoy mismo, sin costo.' },
		{ value: 'domicilio', label: 'A domicilio', detail: 'De 2 a 3 días, $80.' },
		{ value: 'punto', label: 'Punto de entrega', detail: 'Todavía no llega a tu zona.', disabled: true }
	]}
	bind:value
/>
