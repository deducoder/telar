<script lang="ts">
	import Choice from '../../../../../components/Choice/Choice.svelte';
	import Field from '../../../../../components/Field/Field.svelte';

	let value = $state<string | null>('tarjeta');
</script>

{#snippet card()}
	<Field label="Número de tarjeta" name="numero" inputmode="numeric" />
{/snippet}
{#snippet transfer()}
	<Field label="Banco" name="banco" />
	<Field label="CLABE" name="clabe" inputmode="numeric" help="18 números." />
{/snippet}

<Choice
	label="Forma de pago"
	name="pago"
	options={[
		{ value: 'tarjeta', label: 'Tarjeta', fields: card },
		{ value: 'transferencia', label: 'Transferencia', fields: transfer },
		{ value: 'efectivo', label: 'Efectivo', detail: 'Pagas al recibir.' }
	]}
	bind:value
/>
