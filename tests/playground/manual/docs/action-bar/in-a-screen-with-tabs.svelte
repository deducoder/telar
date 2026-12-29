<script lang="ts">
	import ActionBar from '../../../../../components/ActionBar/ActionBar.svelte';
	import TabBar from '../../../../../components/TabBar/TabBar.svelte';

	const EXPORT = 'M440-320v-326L336-542l-56-58 200-200 200 200-56 58-104-104v326h-80ZM240-160q-33 0-56.5-23.5T160-240v-120h80v120h480v-120h80v120q0 33-23.5 56.5T720-160H240Z';
	const ARCHIVE = 'm480-240 160-160-56-56-64 64v-168h-80v168l-64-64-56 56 160 160ZM200-640v440h560v-440H200Zm0 520q-33 0-56.5-23.5T120-200v-499q0-14 4.5-27t13.5-24l50-61q11-14 27.5-21.5T250-840h460q18 0 34.5 7.5T772-811l50 61q9 11 13.5 24t4.5 27v499q0 33-23.5 56.5T760-120H200Zm16-600h528l-34-40H250l-34 40Z';
	const TRASH = 'M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360Z';
	const HOME = 'M240-200h120v-240h240v240h120v-360L480-740 240-560v360Zm-80 80v-480l320-240 320 240v480H520v-240h-80v240H160Zm320-350Z';
	const FILE = 'M320-240h320v-80H320v80Zm0-160h320v-80H320v80ZM240-80q-33 0-56.5-23.500T160-160v-640q0-33 23.500-56.500T240-880h320l240 240v480q0 33-23.500 56.500T720-80H240Zm280-520v-200H240v640h480v-440H520ZM240-800v200-200 640-640Z';

	const tabs = [
		{ href: '#inicio', label: 'Inicio', icon: HOME },
		{ href: '#documentos', label: 'Documentos', icon: FILE }
	];
	let names = $state(['Contrato de renta', 'Recibo de luz', 'Factura de enero', 'Factura de febrero', 'Acta constitutiva', 'Lista de precios', 'Inventario', 'Permiso de uso', 'Póliza de seguro', 'Nómina de enero']);
	let chosen = $state<string[]>([]);
	let box = $state<HTMLElement | undefined>(undefined);
	const actions = [
		{ label: 'Exportar', icon: EXPORT, onclick: () => (chosen = []) },
		{ label: 'Archivar', icon: ARCHIVE, onclick: () => (chosen = []) },
		{ label: 'Eliminar', icon: TRASH, onclick: remove }
	];

	function remove() {
		names = names.filter((name) => !chosen.includes(name));
		chosen = [];
	}
</script>

<div class="box">
	<div class="scroll" bind:this={box}>
		<div class="t-screen">
			<div class="t-screen-body">
				<header class="t-pagehead t-pagehead--tab"><h1>Documentos</h1></header>
				<div class="list">
					{#each names as name (name)}
						<label class="t-row"><input type="checkbox" class="t-check" value={name} bind:group={chosen} /><span>{name}</span></label>
					{:else}
						<p class="t-help">No queda ningún documento.</p>
					{/each}
				</div>
				<ActionBar {actions} open={chosen.length > 0} label="Con lo elegido" scroller={box} />
			</div>
			<div class="t-tabbar-wrap"><TabBar {tabs} current={1} label="Principal" scroller={box} /></div>
		</div>
	</div>
</div>

<style>
	/* The box is the screen: the bar is fixed to it, and what scrolls is inside. */
	.box{ transform:translateZ(0);position:relative;width:100%;max-width:390px;height:560px;margin:0 auto;border-radius:var(--radius-block);overflow:hidden;background:var(--surface);box-shadow:0 0 0 1px var(--line);color:var(--text)}
	.scroll{ height:100%;overflow:auto}
	.scroll>.t-screen{ min-height:100%;flex:none}
	.list{ display:grid;gap:8px}
</style>
