<script lang="ts">
	import Button from '../../../components/Button/Button.svelte';
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import Field from '../../../components/Field/Field.svelte';
	import HoldMenu from '../../../components/HoldMenu/HoldMenu.svelte';
	import IconButton from '../../../components/IconButton/IconButton.svelte';
	import Menu from '../../../components/Menu/Menu.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';
	import Switch from '../../../components/Switch/Switch.svelte';
	import Tooltip from '../../../components/Tooltip/Tooltip.svelte';

	// A Tooltip around controls of the product and an IconButton, in the page, in a box that scrolls (`box`), in a `sheet` or in a `dialog`.
	// `held` puts the menu of the links that leave the app
	let { theme = 'light', box = 'page', held = '' }: { theme?: string; box?: string; held?: string } = $props();
	let open = $state(true);
	let busy = $state(false);
	let done = $state(0);
	let there = $state(true);
	const PLUS = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';
	Object.assign(window, { __busy: (next: boolean) => (busy = next), __there: (next: boolean) => (there = next) });
</script>

{#snippet icon()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={PLUS} /></svg>{/snippet}
{#snippet pieces()}
	<div style="display:flex;flex-direction:column;align-items:flex-start;gap:56px;padding:56px 0 900px">
		<div id="button"><Tooltip text="Lo ven todos al instante"><Button onclick={() => done++}>Publicar</Button></Tooltip></div>
		<div id="disabled"><Tooltip text="Falta el nombre"><Button disabled>Enviar</Button></Tooltip></div>
		<div id="link"><Tooltip text="Se abre en otra página"><a class="t-link" href="#ayuda">Ayuda</a></Tooltip></div>
		<div id="field" style="width:280px"><Tooltip text="Como viene en tu recibo"><Field label="Folio" /></Tooltip></div>
		<div id="switch" style="width:280px"><Tooltip text="También por correo"><Switch label="Avisos" /></Tooltip></div>
		<div id="menu"><Tooltip text="Lo que se puede hacer"><Menu label="Opciones" triggerClass="t-btn t-btn--secondary" items={[{ value: 'a', label: 'Duplicar' }]} onselect={() => {}}>{#snippet trigger()}Opciones{/snippet}</Menu></Tooltip></div>
		<div id="long"><Tooltip text="Una explicación tan larga que no cabe en un solo renglón de un teléfono, y que se tiene que leer completa"><Button variant="secondary">Detalle</Button></Tooltip></div>
		<div id="both"><Tooltip text="Falta elegir algo"><IconButton label="Agregar" disabled>{@render icon()}</IconButton></Tooltip></div>
		<div id="icon"><IconButton label="Guardar" {busy} onclick={() => done++}>{@render icon()}</IconButton></div>
		<div id="icon-off"><IconButton label="Borrar" disabled>{@render icon()}</IconButton></div>
		<div id="icon-link"><IconButton label="Ajustes" href="#ajustes">{@render icon()}</IconButton></div>
		<div id="icon-out"><IconButton label="Otro sitio" href="https://example.com/">{@render icon()}</IconButton></div>
		<div id="edge" style="align-self:flex-end"><IconButton label="Compartir el enlace de esta página con otra persona">{@render icon()}</IconButton></div>
		<div id="gone"><Tooltip text="Se quita solo">{#if there}<button type="button" class="t-btn t-btn--secondary">Quitar</button>{/if}</Tooltip></div>
	</div>
{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;padding:0 16px">
	<output id="done" style="position:fixed;top:0;right:0">{done}</output>
	<output id="open" style="position:fixed;top:0;left:0">{open}</output>
	{#if box === 'sheet'}<Sheet bind:open title="Una hoja" closeLabel="Cerrar">{@render pieces()}</Sheet>
	{:else if box === 'dialog'}<Dialog bind:open label="Un diálogo">{@render pieces()}</Dialog>
	{:else if box === 'scroll'}<div id="zone" style="height:400px;overflow:auto">{@render pieces()}</div>
	{:else}{@render pieces()}{/if}
	{#if held}<HoldMenu label="Enlace" openLabel="Abrir" copyLabel="Copiar enlace" shareLabel="Compartir" copiedLabel="Enlace copiado" copyFailedLabel="No se copió" />{/if}
</div>
