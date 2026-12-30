<script lang="ts">
	import Card from '../../../../components/Card/Card.svelte';
	import CodeInput from '../../../../components/CodeInput/CodeInput.svelte';
	import Days from '../../../../components/Days/Days.svelte';
	import Grip from '../../../../components/Grip/Grip.svelte';
	import Notice from '../../../../components/Notice/Notice.svelte';
	import Stepper from '../../../../components/Stepper/Stepper.svelte';
	import WideRows from '../../../../components/WideRows/WideRows.svelte';
	import { baseSet } from '../icons/icons';

	/** The pieces whose page has no table of states, with the part that answers marked for the class of its state. */
	let { piece, chosen = false, off = false, ...props }: { piece: string; chosen?: boolean; off?: boolean; [prop: string]: any } = $props();
	const current = $derived(chosen ? 'page' : undefined);
	const stroke = (name: string) => baseSet.find((one) => one.name === name)!.d;
	/** Marks the part that answers inside a component. */
	const answers = (part: string) => (box: HTMLElement) => void box.querySelector(part)?.setAttribute('data-one', '');
</script>

{#snippet icon(d: string)}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path {d} /></svg>{/snippet}

{#if piece === 'stepper'}
	<div class="whole" {@attach answers('button:last-of-type')}><Stepper label="Personas" decreaseLabel="Menos" increaseLabel="Más" min={1} max={off ? 4 : 9} value={4} {...props} /></div>
{:else if piece === 'code-input'}
	<div class="whole" {@attach answers('.t-code-input > span:nth-of-type(4)')}><CodeInput label="Código" value="7F3" {...props} /></div>
{:else if piece === 'day'}
	<div class="t-cal-body"><button type="button" data-one class:is-on={chosen} aria-disabled={off || undefined}><span>14</span></button></div>
{:else if piece === 'days'}
	<div class="middle" {@attach answers('button:last-of-type')}><Days label="Días" days={[{ name: 'Lunes', short: 'L' }, { name: 'Martes', short: 'M' }]} value={chosen ? [1] : []} words={{ none: '', all: '', range: () => '', join: () => '' }} /></div>
{:else if piece === 'card'}
	<div class="whole" {@attach answers('.t-card')}><Card title="Mural del centro" detail="Hoy" href="#mural" /></div>
{:else if piece === 'wide-rows'}
	<div class="whole" {@attach answers('.t-wrow')}><WideRows label="Pedidos" cols="1fr auto 24px" columns={[{ key: 'name', label: 'Nombre' }, { key: 'day', label: 'Día' }]} rows={[{ id: 'a', href: '#mural', cells: { name: 'Mural', day: 'Hoy' } }]} current={chosen ? 'a' : undefined} /></div>
{:else if piece === 'grip'}
	<div class="middle" {@attach answers('.t-grip')}><Grip label="Mover" /></div>
{:else if piece === 'notice'}
	<div class="whole" {@attach answers('.t-notice')}><Notice tone="info" title="Activa los avisos" text="Toca para recibirlos." busyLabel="Activando…" onactivate={() => {}} disabled={off} {...props} /></div>
{:else if piece === 'menu-option' || piece === 'menu-removes'}
	<div class="t-menu" role="menu" aria-label="Opciones"><button type="button" role="menuitem" data-one class:danger={piece === 'menu-removes'} class:is-off={off} aria-disabled={off || undefined}>{#if off}<span class="t-menu-two">{piece === 'menu-removes' ? 'Borrar' : 'Publicar'}<small>{piece === 'menu-removes' ? 'Tiene pedidos' : 'Falta una foto'}</small></span>{:else}{piece === 'menu-removes' ? 'Borrar' : 'Publicar'}{/if}</button></div>
{:else if piece === 'option'}
	<div class="t-menu"><button type="button" class="option" data-one class:is-off={off} class:is-chosen={chosen}>{#if off}<span class="t-menu-two">Llamada<small>Primero agrega tu teléfono.</small></span>{:else}<span>Correo</span>{#if chosen}{@render icon('M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z')}{/if}{/if}</button></div>
{:else if piece === 'option-found'}
	<div class="t-menu"><div class="t-autocomplete-list" role="listbox" aria-label="Ciudades"><button type="button" role="option" data-one aria-selected={chosen}><span>Mérida</span></button></div></div>
{:else if piece === 'disclosure'}
	<section class="t-disc-s"><button type="button" class="t-disc" data-one aria-expanded="false"><span class="t-disc-t">Notas <i>3</i></span><span class="t-disc-i">{@render icon('M480-344 240-584l56-56 184 184 184-184 56 56-240 240Z')}</span></button></section>
{:else if piece === 'swipe-remove'}
	<div class="t-swipe whole"><button type="button" class="t-swipe-act" data-one aria-label="Quitar" style="position:relative;width:100%;height:64px;clip-path:none"><span class="t-swipe-in">{@render icon('M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360Z')}</span></button></div>
{:else if piece === 'side-nav'}
	<nav class="t-sidenav" aria-label="Principal"><a href="#agenda" data-one aria-current={current}>{@render icon(stroke('calendar_month'))}<span>Agenda</span></a></nav>
{:else if piece === 'tabs'}
	<div class="t-seg" role="tablist" aria-label="Detalle" style="--segs:2;--shown:{chosen ? 1 : 0}"><span class="t-seg-ind" aria-hidden="true"></span><button type="button" role="tab" aria-selected={!chosen}>Notas</button><button type="button" role="tab" data-one aria-selected={chosen}>Fotos</button></div>
{:else if piece === 'tab-bar'}
	<div class="t-tabbar" style="--tabs:2;--shown:{chosen ? 1 : 0}"><span class="t-tabbar-ind"></span><a href="#buscar" aria-current={chosen ? undefined : 'page'}>{@render icon(stroke('search'))}<span>Buscar</span></a><a href="#agenda" data-one aria-current={current}>{@render icon(stroke('calendar_month'))}<span>Agenda</span></a></div>
{:else if piece === 'breadcrumbs'}
	<nav class="t-crumbs" aria-label="Dónde estás"><ol><li><a href="#proyectos" data-one>Proyectos</a></li></ol></nav>
{:else if piece === 'pagination'}
	<nav class="t-pagination-row" aria-label="Páginas"><a href={off ? undefined : '#pagina-2'} data-one aria-current={current} class:t-pagination-step={off} aria-disabled={off || undefined}>{off ? 'Siguiente' : '2'}</a></nav>
{:else if piece === 'footer'}
	<div class="t-minifoot"><a href="#privacidad" data-one>Aviso de privacidad</a></div>
{/if}

<style>
	.whole {
		width: 100%;
	}
	/* The names of the columns and the days in words are not what answers */
	.whole :global(.t-wrows-head),
	.middle > :global(.t-field > .t-days + .t-help) {
		display: none;
	}
	/* Each one alone, without the box, the edge or the width of what holds it in a screen */
	.t-menu {
		min-width: 0;
		max-width: none;
		padding: 0;
		border: 0;
		background: none;
		box-shadow: none;
	}
	/* The list of a Select is drawn by the browser: this is how its option looks */
	.option {
		width: 100%;
		justify-content: space-between;
	}
	.option.is-chosen {
		font-weight: 500;
	}
	.option.is-chosen .t-ico {
		width: 20px;
		height: 20px;
		color: var(--accent);
	}
	.t-sidenav {
		width: 100%;
		padding: 0;
		border-radius: 0;
		background: none;
		overflow: visible;
	}
	.t-cal-body {
		width: 44px;
		height: auto;
	}
	.t-cal-body,
	.middle {
		justify-self: center;
	}
	.t-minifoot {
		margin: 0;
		padding: 0;
		border: 0;
	}
	/* On a phone the path is not drawn in a screen, and here it is told */
	.t-crumbs {
		display: block;
	}
</style>
