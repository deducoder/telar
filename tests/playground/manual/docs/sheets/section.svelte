<script lang="ts">
	import { tick } from 'svelte';
	import Button from '../../../../../components/Button/Button.svelte';
	import Checkbox from '../../../../../components/Checkbox/Checkbox.svelte';
	import Field from '../../../../../components/Field/Field.svelte';
	import List from '../../../../../components/List/List.svelte';
	import ListItem from '../../../../../components/ListItem/ListItem.svelte';
	import Sheet from '../../../../../components/Sheet/Sheet.svelte';

	let open = $state(false);
	let choosing = $state(false);

	// The sheet first, and then the section inside it
	async function choose() {
		open = true;
		await tick();
		choosing = true;
	}
</script>

<Button variant="secondary" onclick={choose}>Elegir opciones</Button>
<Sheet bind:open title="Elemento uno" closeLabel="Cerrar">
	<div style="display:flex;flex-direction:column;gap:16px">
		<Field label="Nombre" value="Elemento uno" />
		<List label="Más" plain>
			<ListItem label="Opciones" value="3" onclick={() => (choosing = true)} />
		</List>
	</div>
	{#snippet footer()}<Button block onclick={() => (open = false)}>Guardar</Button>{/snippet}
</Sheet>
<Sheet section bind:open={choosing} title="Opciones" closeLabel="Cerrar">
	<Checkbox label="Opción uno" checked />
	<Checkbox label="Opción dos" checked />
	<Checkbox label="Opción tres" checked />
	<Checkbox label="Opción cuatro" />
	{#snippet footer()}<Button block onclick={() => (choosing = false)}>Listo</Button>{/snippet}
</Sheet>
