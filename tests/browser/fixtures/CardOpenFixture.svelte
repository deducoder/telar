<script lang="ts">
	import Badge from '../../../components/Badge/Badge.svelte';
	import Card from '../../../components/Card/Card.svelte';
	import Menu from '../../../components/Menu/Menu.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	const MORE = 'M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z';
	const items = [{ value: 'edit', label: 'Editar' }, { value: 'copy', label: 'Duplicar' }, { value: 'share', label: 'Compartir' }, { value: 'drop', label: 'Archivar' }];
</script>

{#snippet options()}
	<Menu label="Opciones" triggerClass="t-iconbtn t-iconbtn--plain" {items}>
		{#snippet trigger()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={MORE} /></svg>{/snippet}
	</Menu>
{/snippet}

<!-- A list of cards that open their detail: two with options and one with only its content -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;width:390px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px">
	<div id="first">
		<Card title="Mural del centro" detail="Entrega el 8 de enero" href="#mural" {options}>
			{#snippet status()}<Badge status="running" label="En curso" plain />{/snippet}
			<p id="text">Falta elegir los colores del muro norte y confirmar con el barrio la fecha para pintar.</p>
		</Card>
	</div>
	<div id="second"><Card title="Taller de cerámica" detail="Sábados, 10:00" href="#taller" {options}><p>Quedan 4 lugares.</p></Card></div>
	<div id="third"><Card title="Biblioteca" href="#biblioteca"><p>Abre a las 9.</p></Card></div>
</div>
