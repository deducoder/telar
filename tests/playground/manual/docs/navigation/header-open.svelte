<script lang="ts">
	import { MediaQuery } from 'svelte/reactivity';
	import HeadPill from '../../../../../components/HeadPill/HeadPill.svelte';
	import Menu from '../../../../../components/Menu/Menu.svelte';
	import Sheet from '../../../../../components/Sheet/Sheet.svelte';

	const actions = [
		{ value: 'pausar', label: 'Pausar solicitudes' },
		{ value: 'horario', label: 'Horario de atención' },
		{ value: 'ajustes', label: 'Ajustes de solicitudes' }
	];

	// The product chooses: a menu under the button on a wide screen, a sheet from below on a phone
	const wide = new MediaQuery('min-width: 1024px');
	let open = $state(false);
</script>

<!-- The right half opens the options of the page: on a phone a sheet from below, at the reach of the thumb; on a wide screen, a menu under it -->
{#snippet more()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z" /></svg>{/snippet}

<header class="t-pagehead t-pagehead--tab">
	<h1>Solicitudes</h1>
	<HeadPill label="Acciones de la página">
		<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Leer código"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M120-520v-320h320v320H120Zm80-80h160v-160H200v160ZM120-120v-320h320v320H120Zm80-80h160v-160H200v160Zm320-320v-320h320v320H520Zm80-80h160v-160H600v160Z" /></svg></button>
		{#if wide.current}
			<Menu items={actions} label="Más opciones de solicitudes" triggerClass="t-iconbtn t-iconbtn--plain">
				{#snippet trigger()}{@render more()}{/snippet}
			</Menu>
		{:else}
			<button type="button" class="t-iconbtn t-iconbtn--plain" aria-haspopup="dialog" aria-label="Más opciones de solicitudes" onclick={() => (open = true)}>{@render more()}</button>
		{/if}
	</HeadPill>
</header>

{#if !wide.current}
	<Sheet bind:open title="Solicitudes" closeLabel="Cerrar">
		<div class="t-stack">
			{#each actions as action, i (action.value)}
				<div class="t-row t-row--open"><button type="button" class="t-row-open" data-initial={i === 0 ? '' : undefined} onclick={() => (open = false)}>{action.label}</button></div>
			{/each}
		</div>
	</Sheet>
{/if}
