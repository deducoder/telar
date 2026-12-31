<script lang="ts">
	import Tabs from '../../../../../components/Tabs/Tabs.svelte';

	let current = $state(0);
	const tabs = [
		{ label: 'Resumen', content: summary },
		{ label: 'Archivos', content: files },
		{ label: 'Notas', content: notes }
	];
</script>

{#snippet summary()}
	<dl class="t-dl">
		<div><dt>Empieza</dt><dd>Lunes 4</dd></div>
		<div><dt>Termina</dt><dd>Viernes 15</dd></div>
		<div><dt>Personas</dt><dd>12</dd></div>
	</dl>
{/snippet}

{#snippet files()}
	<div class="t-line"><span>Boceto del mural<small>Imagen, 2 MB</small></span></div>
	<div class="t-line"><span>Lista de colores<small>Texto, 1 página</small></span></div>
{/snippet}

{#snippet notes()}
	<div class="t-field">
		<label class="t-label" for="tabs-note">Nota para el grupo</label>
		<textarea class="t-input" id="tabs-note" rows="3" placeholder="Traer ropa que se pueda manchar"></textarea>
	</div>
{/snippet}

<Tabs label="Detalle del proyecto" {tabs} bind:current />
