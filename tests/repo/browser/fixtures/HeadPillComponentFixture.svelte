<script lang="ts">
	import HeadPill from '../../../../components/HeadPill/HeadPill.svelte';

	// The head of a tab with its two actions in the pill: once with `HeadPill` and once with the classes only. The first action is a link
	let { theme = 'light' }: { theme?: string } = $props();
	let chosen = $state('');
	const CODE = 'M120-520v-320h320v320H120Zm80-80h160v-160H200v160ZM120-120v-320h320v320H120Zm80-80h160v-160H200v160Zm320-320v-320h320v320H520Zm80-80h160v-160H600v160Z';
	const MORE =
		'M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z';
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;padding:24px 16px;box-sizing:border-box">
	<div id="component">
		<header class="t-pagehead t-pagehead--tab">
			<h1>Solicitudes</h1>
			<HeadPill label="Acciones de la página" actions={[{ label: 'Leer código', icon: CODE, href: '#codigo' }, { label: 'Más opciones', icon: MORE }]} />
		</header>
	</div>
	<div id="menu">
		<header class="t-pagehead t-pagehead--tab">
			<h1>Solicitudes</h1>
			<HeadPill label="Acciones de la página" actions={[{ label: 'Leer código', icon: CODE, href: '#codigo' }, { label: 'Más opciones', icon: MORE, menu: { title: 'Solicitudes', closeLabel: 'Cerrar', actions: [{ value: 'export', label: 'Exportar' }, { value: 'archive', label: 'Archivar' }], onselect: (value) => (chosen = value) } }]} />
		</header>
		<output id="chosen">{chosen}</output>
	</div>
	<div id="byhand">
		<header class="t-pagehead t-pagehead--tab">
			<h1>Solicitudes</h1>
			<div class="t-headpill" role="group" aria-label="Acciones de la página">
				<a class="t-iconbtn t-iconbtn--plain" href="#codigo" aria-label="Leer código"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CODE} /></svg></a>
				<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Más opciones"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={MORE} /></svg></button>
			</div>
		</header>
	</div>
</div>
