<script lang="ts">
	import Button from '../../../components/Button/Button.svelte';
	import IconButton from '../../../components/IconButton/IconButton.svelte';
	import Tooltip from '../../../components/Tooltip/Tooltip.svelte';

	// Controls of both kinds of text at the sides of the window, one narrower than the corner of its box, and, down the page, one with
	// all its room over it until the page scrolls. `zoom` draws the app bigger
	let { theme = 'light', zoom = '1' }: { theme?: string; zoom?: string } = $props();
	const PLUS = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';
	const LONG = 'Una explicación tan larga que no cabe en un solo renglón de un teléfono, y que se tiene que leer completa';
</script>

{#snippet icon()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={PLUS} /></svg>{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;zoom:{zoom}">
	<div style="display:flex;flex-direction:column;gap:64px;padding:160px 0 900px">
		<div id="middle" style="align-self:center"><Tooltip text="Lo ven todos al instante"><Button variant="secondary">Publicar</Button></Tooltip></div>
		<div id="name" style="align-self:center"><IconButton label="Guardar">{@render icon()}</IconButton></div>
		<div id="start" style="align-self:flex-start"><Tooltip text={LONG}><Button variant="secondary">Detalle</Button></Tooltip></div>
		<div id="end" style="align-self:flex-end"><Tooltip text={LONG}><Button variant="secondary">Detalle</Button></Tooltip></div>
		<div id="name-start" style="align-self:flex-start"><IconButton label="Compartir el enlace de la página">{@render icon()}</IconButton></div>
		<div id="name-end" style="align-self:flex-end"><IconButton label="Compartir el enlace de la página">{@render icon()}</IconButton></div>
		<div id="narrow" style="align-self:flex-start"><Tooltip text="Lo ven todos al instante"><button type="button" style="width:8px;height:32px;padding:0;border:0;margin:0" aria-label="Marca"></button></Tooltip></div>
	</div>
</div>
