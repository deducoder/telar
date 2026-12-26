<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Sheet from '../../../../../components/Sheet/Sheet.svelte';

	let open = $state(false);
	let answer = $state('');
</script>

<Button
	variant="secondary"
	onclick={() => {
		answer = '';
		open = true;
	}}>Ver detalle</Button
>
<Sheet bind:open label="Elemento uno">
	{#snippet header()}
		<div class="head">
			<h2>Elemento uno</h2>
			<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Compartir" onclick={() => (answer = 'Aquí el producto comparte el elemento.')}>
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M240-80q-33 0-56.5-23.5T160-160v-400q0-33 23.5-56.5T240-640h120v80H240v400h480v-400H600v-80h120q33 0 56.5 23.5T800-560v400q0 33-23.5 56.5T720-80H240Zm200-240v-447l-64 64-56-57 160-160 160 160-56 57-64-64v447h-80Z" /></svg>
			</button>
			<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Cerrar" onclick={() => (open = false)}>
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" /></svg>
			</button>
		</div>
	{/snippet}
	<p>Descripción del elemento.</p>
	<p role="status">{answer}</p>
</Sheet>

<style>
	.head{ display:flex;align-items:center;gap:4px}
	.head h2{ flex:1;min-width:0}
	.head .t-iconbtn{ margin-block:-8px}
	p{ margin:0}
</style>
