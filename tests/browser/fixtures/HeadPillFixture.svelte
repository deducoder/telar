<script lang="ts">
	import { baseSet } from '../../playground/manual/icons/icons';

	let { theme = 'light' }: { theme?: string } = $props();

	const code = 'M120-520v-320h320v320H120Zm80-80h160v-160H200v160ZM120-120v-320h320v320H120Zm80-80h160v-160H200v160Zm320-320v-320h320v320H520Zm80-80h160v-160H600v160Z';
	const more = baseSet.find((icon) => icon.name === 'more_vert')!.d;
</script>

{#snippet icon(d: string)}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path {d} /></svg>{/snippet}
{#snippet read()}<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Leer código">{@render icon(code)}</button>{/snippet}
{#snippet options()}<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Más opciones">{@render icon(more)}</button>{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:flex;flex-direction:column;gap:24px">
	<header id="two" class="t-pagehead t-pagehead--tab">
		<h1>Solicitudes</h1>
		<div class="t-headpill" role="group" aria-label="Acciones de la página">{@render read()}{@render options()}</div>
	</header>
	<header id="one" class="t-pagehead t-pagehead--tab">
		<h1>Inicio</h1>
		<button type="button" class="t-iconbtn" aria-label="Leer código">{@render icon(code)}</button>
	</header>
	<!-- On a wide screen the ⋮ of an action sheet is the trigger of a menu, which wraps it in a box of its own -->
	<header id="wrapped" class="t-pagehead t-pagehead--tab">
		<h1>Solicitudes</h1>
		<div class="t-headpill" role="group" aria-label="Acciones de la página">{@render read()}<div style="position:relative;display:inline-block">{@render options()}</div></div>
	</header>
	<header id="long" class="t-pagehead t-pagehead--tab">
		<h1>Solicitudes de la sucursal del centro histórico</h1>
		<div class="t-headpill" role="group" aria-label="Acciones de la página">{@render read()}{@render options()}</div>
	</header>
</div>
