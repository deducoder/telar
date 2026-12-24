<script lang="ts" module>
	export const piece = {
		title: 'Tabs',
		board: 'Tabs',
		states: ['Default', 'In a card'],
		checks: {
			'Default': '[role="tablist"] > .t-seg-ind + [role="tab"][aria-selected="true"]',
			'In a card': '.t-card [role="tabpanel"]:not([hidden])'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Tabs from '../../../components/Tabs/Tabs.svelte';

	const project = [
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
	<div class="t-line"><span>Traer ropa que se pueda manchar</span></div>
{/snippet}

<State name="Default"><Tabs label="Detalle del proyecto" tabs={project} /></State>
<State name="In a card"><div class="t-card"><Tabs label="Detalle del proyecto" tabs={project} current={1} /></div></State>
