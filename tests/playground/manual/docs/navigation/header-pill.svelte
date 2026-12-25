<script lang="ts">
	import HeadPill from '../../../../../components/HeadPill/HeadPill.svelte';
</script>

<div style="display:flex;flex-direction:column;gap:24px">
	<header class="t-pagehead t-pagehead--tab">
		<h1>Solicitudes</h1>
		<HeadPill label="Acciones de la página">
			<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Leer código"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M120-520v-320h320v320H120Zm80-80h160v-160H200v160ZM120-120v-320h320v320H120Zm80-80h160v-160H200v160Zm320-320v-320h320v320H520Zm80-80h160v-160H600v160Z" /></svg></button>
			<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Más opciones de solicitudes"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z" /></svg></button>
		</HeadPill>
	</header>
	<header class="t-pagehead t-pagehead--tab">
		<h1>Elementos</h1>
		<HeadPill label="Acciones de la página">
			<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Crear elemento"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button>
			<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Buscar elementos"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M784-120 532-372q-30 24-69 38t-83 14q-109 0-184.5-75.5T120-580q0-109 75.5-184.5T380-840q109 0 184.5 75.5T640-580q0 44-14 83t-38 69l252 252-56 56ZM380-400q75 0 127.5-52.5T560-580q0-75-52.5-127.5T380-760q-75 0-127.5 52.5T200-580q0 75 52.5 127.5T380-400Z" /></svg></button>
		</HeadPill>
	</header>
</div>
