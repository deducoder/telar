<script lang="ts">
	import AppBar from '../../../../../components/AppBar/AppBar.svelte';

	const actions = [
		{ label: 'Crear receta', icon: 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z', onclick: () => (last = 'Crear receta') },
		{ label: 'Buscar', icon: 'M784-120 532-372q-30 24-69 38t-83 14q-109 0-184.5-75.5T120-580q0-109 75.5-184.5T380-840q109 0 184.5 75.5T640-580q0 44-14 83t-38 69l252 252-56 56ZM380-400q75 0 127.5-52.5T560-580q0-75-52.5-127.5T380-760q-75 0-127.5 52.5T200-580q0 75 52.5 127.5T380-400Z', onclick: () => (last = 'Buscar') },
		{ label: 'Compartir', icon: 'M240-80q-33 0-56.5-23.5T160-160v-400q0-33 23.5-56.5T240-640h120v80H240v400h480v-400H600v-80h120q33 0 56.5 23.5T800-560v400q0 33-23.5 56.5T720-80H240Zm200-240v-447l-64 64-56-57 160-160 160 160-56 57-64-64v447h-80Z', onclick: () => (last = 'Compartir') }
	];
	let last = $state('');
	let box = $state<HTMLElement | undefined>(undefined);
</script>

<div class="box" bind:this={box}>
	<div class="t-screen">
		<div class="t-screen-body">
			<AppBar title="Recetas" back={{ href: '#inicio', label: 'Regresar a Inicio' }} {actions} sticky scroller={box} />
			<p class="t-help" role="status">{last ? `Tocaste «${last}».` : 'Desplaza la lista.'}</p>
			<div class="list">
				{#each { length: 14 } as _, at (at)}<a class="t-row" href="#receta-{at + 1}">Receta {at + 1}</a>{/each}
			</div>
		</div>
	</div>
</div>

<style>
	/* The box of the manual is the screen: what stays at its top stays in the box, and the box scrolls like the page. */
	.box{ width:100%;max-width:390px;height:480px;margin:0 auto;border-radius:var(--radius-block);overflow:auto;background:var(--surface);box-shadow:0 0 0 1px var(--line);color:var(--text)}
	.box>.t-screen{ min-height:100%}
	.list{ display:flex;flex-direction:column;gap:8px}
</style>
