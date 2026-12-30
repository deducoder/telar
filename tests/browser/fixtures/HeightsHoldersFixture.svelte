<script lang="ts">
	import Autocomplete from '../../../components/Autocomplete/Autocomplete.svelte';
	import Button from '../../../components/Button/Button.svelte';
	import DatePicker from '../../../components/DatePicker/DatePicker.svelte';
	import Field from '../../../components/Field/Field.svelte';
	import IconButton from '../../../components/IconButton/IconButton.svelte';
	import RangeField from '../../../components/RangeField/RangeField.svelte';
	import Select from '../../../components/Select/Select.svelte';
	import Stepper from '../../../components/Stepper/Stepper.svelte';

	let { theme = 'light', small: asked = '' }: { theme?: string; small?: string } = $props();
	const small = $derived(asked === 'true');
	const PLACES = [
		{ value: 'centro', label: 'Centro' },
		{ value: 'norte', label: 'Norte' }
	];
	const PLUS = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';
	const range = { startLabel: 'Desde', endLabel: 'Hasta', separator: 'a', error: 'El final va antes del inicio.' };
</script>

{#snippet ico()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={PLUS} /></svg>{/snippet}
{#snippet fields()}
	<Field label="Nombre" value="Ana" icon={PLUS} clearLabel="Borrar" {small} />
	<Select label="Sucursal" options={PLACES} value="centro" {small} />
	<Autocomplete label="Ciudad" options={PLACES} value="centro" emptyLabel={() => 'Nada'} countLabel={String} clearLabel="Quitar" {small} />
	<DatePicker label="Día" value="2027-01-12" optional clearLabel="Quitar" {small} />
	<Stepper label="Personas" variant="field" value={2} decreaseLabel="Menos" increaseLabel="Más" {small} />
{/snippet}
{#snippet pair()}
	<Button variant="secondary" {small}>Volver</Button>
	<Button {small}>Guardar</Button>
{/snippet}

<!-- The pieces of Telar that hold fields and buttons, one under another, each with its name -->
<div class="telar" data-theme={theme} style="box-sizing:border-box;padding:16px;display:grid;grid-template-columns:minmax(0,1fr);gap:24px">
	<div class="t-dialog" data-holder="dialog" style="position:static;transform:none;opacity:1;visibility:visible;margin:0;width:100%;box-sizing:border-box"><div class="t-dialog-title"><h2>Editar</h2><IconButton label="Cerrar" variant="text">{@render ico()}</IconButton></div>{@render fields()}<div class="t-decide">{@render pair()}</div></div>
	<section class="t-card" data-holder="card"><div class="t-card-head"><h3>Tarjeta</h3><IconButton label="Más" variant="text">{@render ico()}</IconButton></div>{@render fields()}<div class="t-card-foot">{@render pair()}</div></section>
	<div class="t-group" data-holder="group">{@render fields()}</div>
	<div data-holder="range of dates"><RangeField {...range} label="Periodo" type="date" start="2027-01-12" end="2027-01-14" clearLabel="Quitar" {small} /></div>
	<div data-holder="range of times"><RangeField {...range} label="Horario" type="time" start="10:00" end="12:00" clearLabel="Quitar" {small} /></div>
	<div data-holder="range of amounts"><RangeField {...range} label="Lugares" type="quantity" start={2} end={4} min={1} max={20} decreaseLabel="Menos" increaseLabel="Más" {small} /></div>
	<div data-holder="label with its action" style="padding-top:8px"><div class="t-field"><div class="t-label-row"><label class="t-label" for="own">Turno</label><button type="button" class="t-btn t-btn--text t-btn--small">Quitar</button></div><input class="t-input" id="own" value="Mañana" /></div></div>
	<div class="t-header" data-holder="header"><button type="button" class="t-iconbtn" aria-label="Menú">{@render ico()}</button><span style="flex:1"></span><Button variant="text" {small}>Entrar</Button></div>
	<div class="t-sumbar" data-holder="summary bar" style="position:relative"><div><b>2 productos</b><span>$120</span></div><Button>Pagar</Button></div>
	<div class="t-row" data-holder="row"><span>Pan</span><Stepper value={2} variant="small" decreaseLabel="Menos" increaseLabel="Más" /></div>
	<div data-holder="toolbar" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center"><button type="button" class="t-search" style="width:160px"><span>Buscar</span></button><Select label="Orden" options={PLACES} value="centro" compact {small} /><Stepper value={2} decreaseLabel="Menos" increaseLabel="Más" /><IconButton label="Agregar" large>{@render ico()}</IconButton><Button {small}>Nuevo</Button></div>
</div>
