<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Field from '../../../../../components/Field/Field.svelte';
	import Sheet from '../../../../../components/Sheet/Sheet.svelte';

	let open = $state(false);
	let saved = $state('Elemento uno');
	let name = $state<string | null>('Elemento uno');
</script>

<Button
	variant="secondary"
	onclick={() => {
		name = saved;
		open = true;
	}}>Editar sin cambios</Button
>
<Sheet bind:open label="Elemento uno">
	{#snippet header()}
		<div class="head">
			<h2>Elemento uno</h2>
			<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Cerrar" onclick={() => (open = false)}>
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" /></svg>
			</button>
		</div>
	{/snippet}
	<form
		id="nothing-to-save"
		onsubmit={(event) => {
			event.preventDefault();
			saved = name ?? '';
			open = false;
		}}
	>
		<Field label="Nombre" bind:value={name} />
	</form>
	{#snippet footer()}<Button block type="submit" form="nothing-to-save" disabled={(name ?? '') === saved}>Guardar</Button>{/snippet}
</Sheet>

<style>
	.head{ display:flex;align-items:center;gap:4px}
	.head h2{ flex:1;min-width:0}
	.head .t-iconbtn{ margin-block:-8px}
</style>
