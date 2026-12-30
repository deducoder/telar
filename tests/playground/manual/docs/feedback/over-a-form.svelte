<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Field from '../../../../../components/Field/Field.svelte';
	import Notice from '../../../../../components/Notice/Notice.svelte';

	let phone = $state('');
</script>

<div style="display:flex;flex-direction:column;gap:16px;width:100%">
	<Notice tone="warning" title="Falta un dato para terminar" text="Escribe tu teléfono para avisarte." />
	<Field label="Teléfono" type="tel" bind:value={phone} />
	<Button>Guardar</Button>
</div>
