<script lang="ts">
	import AppBar from '../../../../../components/AppBar/AppBar.svelte';
	import HeadPill from '../../../../../components/HeadPill/HeadPill.svelte';
	import Menu from '../../../../../components/Menu/Menu.svelte';
	import Sheet from '../../../../../components/Sheet/Sheet.svelte';

	const options = [
		{ value: 'pausar', label: 'Pausar solicitudes' },
		{ value: 'horario', label: 'Horario de atención' },
		{ value: 'ajustes', label: 'Ajustes de solicitudes' }
	];

	// The product chooses: a menu under the button on a wide screen, a sheet from below on a phone
	let width = $state(0);
	const wide = $derived(width >= 1024);
	let open = $state(false);
</script>

<svelte:window bind:innerWidth={width} />

<!-- The right half opens the options of the page: on a phone a sheet from below, at the reach of the thumb; on a wide screen, a menu under it -->
{#snippet more()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z" /></svg>{/snippet}

<AppBar title="Solicitudes">
	{#snippet actions()}
		<HeadPill label="Acciones de la página">
			<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Leer código"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M120-520v-320h320v320H120Zm80-80h160v-160H200v160ZM120-120v-320h320v320H120Zm80-80h160v-160H200v160Zm320-320v-320h320v320H520Zm80-80h160v-160H600v160Z" /></svg></button>
			{#if wide}
				<Menu items={options} label="Más opciones de solicitudes" triggerClass="t-iconbtn t-iconbtn--plain">
					{#snippet trigger()}{@render more()}{/snippet}
				</Menu>
			{:else}
				<button type="button" class="t-iconbtn t-iconbtn--plain" aria-haspopup="dialog" aria-label="Más opciones de solicitudes" onclick={() => (open = true)}>{@render more()}</button>
			{/if}
		</HeadPill>
	{/snippet}
</AppBar>

{#if !wide}
	<Sheet bind:open title="Solicitudes" closeLabel="Cerrar">
		<div class="t-stack">
			{#each options as action, i (action.value)}
				<div class="t-row t-row--open"><button type="button" class="t-row-open" data-initial={i === 0 ? '' : undefined} onclick={() => (open = false)}>{action.label}</button></div>
			{/each}
		</div>
	</Sheet>
{/if}
