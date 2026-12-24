<script lang="ts">
	import Button from '../../../components/Button/Button.svelte';
	import DatePicker from '../../../components/DatePicker/DatePicker.svelte';
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import Field from '../../../components/Field/Field.svelte';
	import TimePicker from '../../../components/TimePicker/TimePicker.svelte';

	// A task a person opens from its button. `fields`: none leaves only text. `foot`: none, pair or three. `head`: own writes the head of the
	// product. `lines`: how much text goes after the fields. `pickers`: a day and a time too. `initial`: a field the product asks to start in
	let { theme = 'light', fields = 'yes', foot = 'pair', head = '', lines = '0', pickers = '', initial = '' }: { theme?: string; fields?: string; foot?: string; head?: string; lines?: string; pickers?: string; initial?: string } = $props();
	let open = $state(false);
	let closed = $state(0);
	let name = $state<string | null>('Sección uno');
	let day = $state<string | null>('2026-12-22');
	let time = $state<string | null>('10:30');
</script>

{#snippet own({ close }: { close: () => void })}<b id="own-head">Paso 1 de 2</b><button type="button" id="own-close" onclick={close}>Salir</button>{/snippet}
{#snippet buttons({ close }: { close: () => void })}
	{#if foot === 'three'}<Button variant="text" danger>Eliminar</Button>{/if}
	<Button variant="secondary" onclick={close}>Cancelar</Button>
	<Button type="submit">Guardar</Button>
{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh">
	<button type="button" id="before">Antes</button>
	<button type="button" id="open" onclick={() => (open = true)}>Editar</button>
	<Dialog bind:open title="Editar sección" closeLabel="Cerrar" header={head ? own : undefined} footer={foot === 'none' ? undefined : buttons} onclose={() => closed++}>
		<p id="text" style="margin:0">Lo que cambies se ve de inmediato.</p>
		{#if fields !== 'none'}
			<Field id="name" name="name" label="Nombre" bind:value={name} />
			<Field id="note" name="note" label="Nota" data-initial={initial ? '' : undefined} />
		{/if}
		{#if pickers}
			<DatePicker id="day" name="day" label="Desde qué día" bind:value={day} />
			<TimePicker id="time" name="time" label="A qué hora" bind:value={time} />
		{/if}
		{#each Array.from({ length: Number(lines) }, (_, i) => i) as line (line)}<p style="margin:0">Línea {line + 1}</p>{/each}
	</Dialog>
	<output id="closed">{closed}</output>
</div>
