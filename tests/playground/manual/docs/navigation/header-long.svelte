<script lang="ts">
	import HeadPill from '../../../../../components/HeadPill/HeadPill.svelte';
</script>

<!-- A phone 320 wide: the title is cut before the pill moves or shrinks -->
<div style="max-width:320px">
	<header class="t-pagehead t-pagehead--tab">
		<h1>Solicitudes de la sucursal del centro</h1>
		<HeadPill label="Acciones de la página">
			<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Leer código"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M120-520v-320h320v320H120Zm80-80h160v-160H200v160ZM120-120v-320h320v320H120Zm80-80h160v-160H200v160Zm320-320v-320h320v320H520Zm80-80h160v-160H600v160Z" /></svg></button>
			<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Más opciones de solicitudes"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z" /></svg></button>
		</HeadPill>
	</header>
</div>
