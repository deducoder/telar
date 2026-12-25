<script lang="ts">
	import type { Snippet } from 'svelte';
	import HeadPill from '../../../components/HeadPill/HeadPill.svelte';
	import Menu from '../../../components/Menu/Menu.svelte';
	import Tooltip from '../../../components/Tooltip/Tooltip.svelte';

	// The head of a tab with two buttons in the pill: with the buttons of the product (alone, and with one in a `Menu` or a `Tooltip` at each end), with the
	// deprecated `actions` and with the classes only. The first one is a link
	let { theme = 'light' }: { theme?: string } = $props();
	let chosen = $state('');
	const CODE = 'M120-520v-320h320v320H120Zm80-80h160v-160H200v160ZM120-120v-320h320v320H120Zm80-80h160v-160H200v160Zm320-320v-320h320v320H520Zm80-80h160v-160H600v160Z';
	const MORE =
		'M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z';
	const look = 't-iconbtn t-iconbtn--plain';
	const options = [{ value: 'copy', label: 'Duplicar' }, { value: 'share', label: 'Compartir' }];
</script>

{#snippet code()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CODE} /></svg>{/snippet}
{#snippet more()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={MORE} /></svg>{/snippet}
{#snippet link()}<a class={look} href="#codigo" aria-label="Leer código">{@render code()}</a>{/snippet}
{#snippet menu()}<Menu label="Más opciones" triggerClass={look} trigger={more} items={options} onselect={(value) => (chosen = value)} />{/snippet}
{#snippet tip()}<Tooltip label="Más opciones" buttonClass={look}>{@render more()}</Tooltip>{/snippet}
{#snippet plain()}<button type="button" class={look} aria-label="Más opciones">{@render more()}</button>{/snippet}
{#snippet own(id: string, first: Snippet, second: Snippet)}
	<header {id} class="t-pagehead t-pagehead--tab">
		<h1>Solicitudes</h1>
		<HeadPill label="Acciones de la página">
			{@render first()}
			{@render second()}
		</HeadPill>
	</header>
{/snippet}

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
	{@render own('own', link, plain)}
	{@render own('own-menu', link, menu)}
	{@render own('own-menu-first', menu, link)}
	{@render own('own-tip', link, tip)}
	{@render own('own-tip-first', tip, link)}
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
