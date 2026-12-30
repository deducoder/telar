<script lang="ts">
	import Autocomplete from '../../../components/Autocomplete/Autocomplete.svelte';
	import Button from '../../../components/Button/Button.svelte';
	import DatePicker from '../../../components/DatePicker/DatePicker.svelte';
	import Field from '../../../components/Field/Field.svelte';
	import IconButton from '../../../components/IconButton/IconButton.svelte';
	import RangeField from '../../../components/RangeField/RangeField.svelte';
	import Select from '../../../components/Select/Select.svelte';
	import Stepper from '../../../components/Stepper/Stepper.svelte';
	import TimePicker from '../../../components/TimePicker/TimePicker.svelte';

	let { theme = 'light', small: asked = '' }: { theme?: string; small?: string } = $props();
	const small = $derived(asked === 'true');
	const PLACES = [
		{ value: 'centro', label: 'Centro' },
		{ value: 'norte', label: 'Norte' }
	];
	const PLUS = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';
	const range = { label: 'Periodo', startLabel: 'Desde', endLabel: 'Hasta', separator: 'a', error: 'El final va antes del inicio.' };
</script>

{#snippet ico()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={PLUS} /></svg>{/snippet}

<!-- One of every field and of every button, each under the name the test calls it by -->
<div class="telar" data-theme={theme} style="box-sizing:border-box;padding:16px;display:grid;gap:16px;width:min(100%,480px)">
	<div data-field="text"><Field label="Nombre" value="Ana" {small} /></div>
	<div data-field="money"><Field label="Precio" type="money" value={120} currency="MXN" {small} /></div>
	<div data-field="units"><Field label="Peso" type="integer" value={12} suffix="kg" {small} /></div>
	<div data-field="icon"><Field label="Buscar" value="Mantel" icon={PLUS} clearLabel="Borrar" {small} /></div>
	<div data-field="password"><Field label="Contraseña" type="password" value="secreto" showLabel="Mostrar" hideLabel="Ocultar" {small} /></div>
	<div data-field="action"><Field label="Código" value="A1" action={{ icon: PLUS, label: 'Generar', onclick: () => {} }} {small} /></div>
	<div data-field="select"><Select label="Sucursal" options={PLACES} value="centro" {small} /></div>
	<div data-field="select with an icon"><Select label="Lugar" icon={PLUS} options={PLACES} value="centro" {small} /></div>
	<div data-field="autocomplete"><Autocomplete label="Ciudad" options={PLACES} value="centro" emptyLabel={() => 'Nada'} countLabel={String} clearLabel="Quitar" {small} /></div>
	<div data-field="date"><DatePicker label="Día" value="2027-01-12" optional clearLabel="Quitar" {small} /></div>
	<div data-field="time"><TimePicker label="Hora" value="10:00" optional clearLabel="Quitar" {small} /></div>
	<div data-field="amount"><Stepper label="Personas" variant="field" value={2} decreaseLabel="Menos" increaseLabel="Más" {small} /></div>
	<div data-field="range of dates"><RangeField {...range} type="date" start="2027-01-12" end="2027-01-14" {small} /></div>
	<div data-field="range of times"><RangeField {...range} type="time" start="10:00" end="12:00" {small} /></div>
	<div data-field="range of money"><RangeField {...range} type="money" currency="MXN" start={10} end={20} {small} /></div>
	<div data-loose style="display:flex"><Select label="Turno" icon={PLUS} options={PLACES} value="centro" compact {small} /></div>
	<div style="display:flex;gap:8px">
		<Button data-name="button" {small}>Guardar</Button>
		<Button data-name="tonal" variant="tonal" {small}>Volver</Button>
	</div>
	<div style="display:flex;gap:8px">
		<IconButton data-name="icon" label="Agregar" {small}>{@render ico()}</IconButton>
		<IconButton data-name="second icon" label="Editar" {small}>{@render ico()}</IconButton>
		<IconButton data-name="large icon" label="Buscar" large>{@render ico()}</IconButton>
	</div>
	<div style="display:grid;gap:8px;justify-items:start">
		<IconButton data-name="above" label="Subir" {small}>{@render ico()}</IconButton>
		<IconButton data-name="below" label="Bajar" {small}>{@render ico()}</IconButton>
	</div>
	<!-- In a bar -->
	<div class="t-header"><button type="button" class="t-iconbtn" data-bar="header" aria-label="Menú">{@render ico()}</button></div>
	<div class="t-headpill" role="group" aria-label="Acciones"><button type="button" class="t-iconbtn t-iconbtn--plain" data-bar="pill" aria-label="Editar">{@render ico()}</button><button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Buscar">{@render ico()}</button></div>
	<!-- What shares a row with a field -->
	<div class="t-seg" role="group" aria-label="Vista" data-row="segments"><button type="button" aria-pressed="true">Día</button><button type="button" aria-pressed="false">Semana</button></div>
	<div data-row="compact" style="display:flex"><Select label="Orden" options={PLACES} value="centro" compact /></div>
	<div data-row="stepper" style="display:flex"><Stepper value={2} decreaseLabel="Menos" increaseLabel="Más" /></div>
	<button type="button" class="t-search" data-row="search"><span>Buscar</span></button>
</div>
