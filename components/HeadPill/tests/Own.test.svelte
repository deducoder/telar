<script lang="ts">
	import HeadPill from '../HeadPill.svelte';
	import Menu from '../../Menu/Menu.svelte';
	import Sheet from '../../Sheet/Sheet.svelte';

	// The buttons of the product in the pill: a link, a menu and a button that opens a sheet of its own
	let open = $state(false);
	const look = 't-iconbtn t-iconbtn--plain';
</script>

{#snippet icon()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M120-520v-320h320v320H120Zm80-80h160v-160H200v160Z" /></svg>{/snippet}

<HeadPill label="Acciones de la página">
	<a class={look} href="/codigo" aria-label="Leer código">{@render icon()}</a>
	<Menu label="Crear" triggerClass={look} trigger={icon} items={[{ value: 'product', label: 'Producto' }, { value: 'combo', label: 'Combo' }]} />
	<button type="button" class={look} aria-label="Filtrar" aria-haspopup="dialog" onclick={() => (open = true)}>{@render icon()}</button>
</HeadPill>

<Sheet bind:open label="Filtros">
	{#snippet header()}<h2>Filtros</h2>{/snippet}
	<p>Todo</p>
</Sheet>
