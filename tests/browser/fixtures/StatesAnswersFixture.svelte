<script lang="ts">
	import Autocomplete from '../../../components/Autocomplete/Autocomplete.svelte';
	import Checkbox from '../../../components/Checkbox/Checkbox.svelte';
	import Choice from '../../../components/Choice/Choice.svelte';
	import CodeInput from '../../../components/CodeInput/CodeInput.svelte';
	import DatePicker from '../../../components/DatePicker/DatePicker.svelte';
	import Field from '../../../components/Field/Field.svelte';
	import FileUpload from '../../../components/FileUpload/FileUpload.svelte';
	import Select from '../../../components/Select/Select.svelte';
	import Slider from '../../../components/Slider/Slider.svelte';
	import Stepper from '../../../components/Stepper/Stepper.svelte';
	import Switch from '../../../components/Switch/Switch.svelte';
	import TextArea from '../../../components/TextArea/TextArea.svelte';
	import TimePicker from '../../../components/TimePicker/TimePicker.svelte';

	/** The answer that every piece shows. */
	let { theme = 'light', error, checking, success }: { theme?: string; error?: string; checking?: string; success?: string } = $props();
	const PLACES = [
		{ value: 'centro', label: 'Centro' },
		{ value: 'norte', label: 'Norte' }
	];
	const says = $derived({ error, checking, success });
	/** What was wrong is right now: the product takes the error away. */
	let solved = $state(false);
	$effect(() => {
		const solve = () => (solved = true);
		addEventListener('solved', solve);
		return () => removeEventListener('solved', solve);
	});
</script>

<!-- One of every piece that answers what a person wrote or chose, all with the same answer -->
<div class="telar" data-theme={theme} style="padding:24px;display:grid;gap:16px;width:min(100%,480px)">
	<div data-name="field"><Field label="Correo" value="ana@correo" {...says} /></div>
	<div data-name="search"><Field label="Buscar" type="search" value="Ana" clearLabel="Borrar" {...says} /></div>
	<div data-name="area"><TextArea label="Nota" value="Sin cebolla" {...says} /></div>
	<div data-name="select"><Select label="Sucursal" options={PLACES} value="centro" {...says} /></div>
	<div data-name="autocomplete"><Autocomplete label="Ciudad" options={PLACES} value="centro" emptyLabel={() => 'Sin resultados'} countLabel={(count) => `${count}`} clearLabel="Borrar" {...says} /></div>
	<div data-name="code"><CodeInput label="Código" value="12" {...says} /></div>
	<div data-name="amount"><Stepper label="Personas" variant="field" value={2} decreaseLabel="Menos" increaseLabel="Más" {...says} /></div>
	<div data-name="stepper"><Stepper label="Mesas" value={2} decreaseLabel="Menos" increaseLabel="Más" {...says} /></div>
	{#if error}
		<div data-name="compact"><Select label="Sucursal" options={PLACES} value="centro" compact {error} /></div>
		<div data-name="date"><DatePicker label="Día" value="2027-01-12" {error} /></div>
		<div data-name="time"><TimePicker label="Hora" value="10:00" {error} /></div>
		<div data-name="check"><Checkbox label="Acepto" {error} /></div>
		<div data-name="check on"><Checkbox label="Recibir avisos" checked {error} /></div>
		<div data-name="switch"><Switch label="Abierto" checked {error} /></div>
		<div data-name="choice"><Choice label="Entrega" options={PLACES} value="centro" {error} /></div>
		<div data-name="slider"><Slider label="Volumen" min={0} max={10} value={5} error={solved ? undefined : error} /></div>
		<div data-name="file"><FileUpload label="Recibo" {error} /></div>
		<div data-name="photo"><FileUpload label="Foto" photo {error} /></div>
		<div data-name="files"><FileUpload label="Papeles" max={3} files={[{ name: 'acta.pdf', error }]} onretry={() => {}} /></div>
		<a href="#code" data-name="notice" class="t-notice t-notice--danger t-notice--action"><span>No se guardó el pedido</span></a>
	{/if}
</div>
