<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Field from '../../../../../components/Field/Field.svelte';
	import List from '../../../../../components/List/List.svelte';
	import ListItem from '../../../../../components/ListItem/ListItem.svelte';
	import Sheet from '../../../../../components/Sheet/Sheet.svelte';
	import TextArea from '../../../../../components/TextArea/TextArea.svelte';

	let open = $state(false);
</script>

<Button variant="secondary" onclick={() => (open = true)}>Abrir hoja completa</Button>
<Sheet bind:open size="full" title="Elemento uno" closeLabel="Cerrar">
	<div style="display:flex;flex-direction:column;gap:16px">
		<Field label="Nombre" value="Elemento uno" />
		<TextArea label="Descripción" value="Un texto de varias líneas." />
		<List label="Más" plain>
			<ListItem label="Opciones" value="3" href="#opciones" />
			<ListItem label="Detalles" href="#detalles" />
		</List>
		<Field label="Código" value="A-01" />
	</div>
	{#snippet footer()}<Button block onclick={() => (open = false)}>Guardar</Button>{/snippet}
</Sheet>
