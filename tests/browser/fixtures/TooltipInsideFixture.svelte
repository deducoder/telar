<script lang="ts">
	import Button from '../../../components/Button/Button.svelte';
	import Checkbox from '../../../components/Checkbox/Checkbox.svelte';
	import DatePicker from '../../../components/DatePicker/DatePicker.svelte';
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import IconButton from '../../../components/IconButton/IconButton.svelte';
	import RangeField from '../../../components/RangeField/RangeField.svelte';
	import Select from '../../../components/Select/Select.svelte';
	import Stepper from '../../../components/Stepper/Stepper.svelte';
	import TimePicker from '../../../components/TimePicker/TimePicker.svelte';
	import Tooltip from '../../../components/Tooltip/Tooltip.svelte';
	import Upload from '../../../components/Upload/Upload.svelte';

	// What a Tooltip may hold besides one plain control: another Tooltip, the pieces of Telar whose first element takes no focus or that have
	// more than one control, other icon buttons and a dialog. `only` draws the places it names
	let { theme = 'light', only = '' }: { theme?: string; only?: string } = $props();
	const draws = (id: string) => !only || only.split(' ').includes(id);
	let open = $state(false);
	let kind = $state('button');
	Object.assign(globalThis, { __kind: (next: string) => (kind = next) });
	const PLUS = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';
</script>

{#snippet icon()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={PLUS} /></svg>{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;padding:0 16px">
	<div style="display:flex;flex-direction:column;align-items:flex-start;gap:56px;padding:56px 0 900px">
		{#if draws('nested')}<div id="nested"><Tooltip text="Fuera"><Tooltip text="Dentro"><Button>Publicar</Button></Tooltip></Tooltip></div>{/if}
		{#if draws('nested-two')}<div id="nested-two"><Tooltip text="Fuera"><div style="display:flex;gap:80px"><Tooltip text="Dentro"><Button>Uno</Button></Tooltip><Button>Dos</Button></div></Tooltip></div>{/if}
		{#if draws('date')}<div id="date" style="width:280px"><Tooltip text="Lo del periodo"><DatePicker label="Primer día" optional="Opcional" clearLabel="Quitar la fecha" value="2026-12-28" /></Tooltip></div>{/if}
		{#if draws('time')}<div id="time" style="width:176px"><Tooltip text="Lo del periodo"><TimePicker label="Hora" value="10:00" /></Tooltip></div>{/if}
		{#if draws('range')}<div id="range" style="width:400px"><Tooltip text="Lo del periodo"><RangeField label="Vigencia" type="date" startLabel="Inicio" endLabel="Fin" separator="a" /></Tooltip></div>{/if}
		{#if draws('upload')}<div id="upload"><Tooltip text="Lo del periodo"><Upload accept="image/png" emptyLabel="Agregar" editLabel="Cambiar" emptyAriaLabel="Agregar foto" editAriaLabel="Cambiar foto" chooseAnotherLabel="Elegir otra" removeLabel="Quitar" progressLabel="Subiendo" /></Tooltip></div>{/if}
		{#if draws('stepper')}<div id="stepper"><Tooltip text="Lo del periodo"><Stepper label="Personas" value={2} min={1} max={10} decreaseLabel="Menos" increaseLabel="Más" /></Tooltip></div>{/if}
		{#if draws('select')}<div id="select" style="width:280px"><Tooltip text="Lo del periodo"><Select label="Forma de pago" options={[{ value: 'a', label: 'Efectivo' }, { value: 'b', label: 'Tarjeta' }]} value="a" /></Tooltip></div>{/if}
		{#if draws('checkbox')}<div id="checkbox" style="width:280px"><Tooltip text="Lo del periodo"><Checkbox label="Acepto" /></Tooltip></div>{/if}
		{#if draws('others')}<div id="others"><Tooltip text="Lo ven todos"><div style="display:flex;gap:80px"><Button>Publicar</Button><IconButton label="Copiar">{@render icon()}</IconButton><IconButton label="Borrar" disabled>{@render icon()}</IconButton></div></Tooltip></div>{/if}
		{#if draws('icon')}<div id="icon"><Tooltip text="Lo ven todos"><IconButton label="Agregar">{@render icon()}</IconButton></Tooltip></div>{/if}
		{#if draws('dialog')}<div id="dialog"><Tooltip text="Lo ven todos"><Button onclick={() => (open = true)}>Abrir</Button><Dialog bind:open label="Un diálogo"><div style="padding:48px"><IconButton label="Copiar">{@render icon()}</IconButton></div></Dialog></Tooltip></div>{/if}
		{#if draws('swap')}<div id="swap"><Tooltip text="Lo ven todos">{#if kind === 'button'}<Button>Publicar</Button>{:else if kind === 'icon'}<IconButton label="Agregar">{@render icon()}</IconButton>{/if}</Tooltip></div>{/if}
	</div>
</div>
