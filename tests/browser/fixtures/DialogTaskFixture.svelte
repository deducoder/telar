<script lang="ts">
	import Button from '../../../components/Button/Button.svelte';
	import DatePicker from '../../../components/DatePicker/DatePicker.svelte';
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import Field from '../../../components/Field/Field.svelte';
	import TextArea from '../../../components/TextArea/TextArea.svelte';
	import TimePicker from '../../../components/TimePicker/TimePicker.svelte';

	// A task a person opens from its button. `fields`: none leaves only text. `foot`: none, or the decisions of the task: `save` alone, `two`, `long` (two with long names), `three`, `danger` (one goes to its own address) or `leave` (a button of the product that closes). `more`: a third decision that comes later. `head`: own writes the head of the
	// product. `ends`: its form calls onsubmit, goes to formaction, or there is no form. `save`: `off` has nothing to save, `reject` is refused
	// after a wait, `slow` never ends, `aria` has a button of the product that says it is off. `wrong`: what fails when it is sent, a `day`, a `time` or a `loose` field of the browser that are empty, or the `day-said` and the `time-said` the product finds wrong; `marked` opens with an error. `around`: written in a form of the page. `method`: how its form is sent. `asks`: the content holds a question that deletes. `loaded`: open from the start. `lines`: how much text goes after the fields. `pickers`: a day and a time too. `initial`: a field the product asks to start in. `stays`: the product keeps it open when the person leaves it. `width`: how wide the product asks it to be, or `none`
	let { theme = 'light', fields = 'yes', foot = 'save', head = '', lines = '0', pickers = '', initial = '', ends = '', save = '', asks = '', area = '', loaded = '', wrong = '', around = '', method = '', width = '560', stays = '' }: { stays?: string; width?: string; theme?: string; fields?: string; foot?: string; head?: string; lines?: string; pickers?: string; initial?: string; ends?: string; save?: string; asks?: string; area?: string; loaded?: string; wrong?: string; around?: string; method?: string } = $props();
	let open = $state(!!loaded);
	let saved = $state.raw<string[]>([]);
	let busy = $state(false);
	let refused = $state<string>();
	let note = $state<string | null>('');
	let closed = $state(0);
	// What the product heard before it closed
	let asked = $state<string[]>([]);
	function leaving(by: string) {
		asked.push(by);
		if (stays) return false;
	}
	let outside = $state(0);
	let said = $state(false);
	let more = $state(false);
	let name = $state<string | null>('Sección uno');
	let day = $state<string | null>(wrong === 'day' ? null : '2026-12-22');
	let time = $state<string | null>(wrong === 'time' ? null : '10:30');

	function send(event: SubmitEvent) {
		saved = [...saved, JSON.stringify(Object.fromEntries(new FormData(event.target as HTMLFormElement, event.submitter)))];
		if (wrong.endsWith('-said')) return void (said = true);
		if (note === 'mal' || save === 'keep') return;
		if (!save) return void (open = false);
		busy = true;
		if (save === 'reject') setTimeout(() => ((busy = false), (refused = 'Ya existe')), 50);
	}

	/** A form that goes to its address does not call the product: it hears the page, and says it is saving once it is on its way. */
	function leave() {
		if (ends === 'formaction' && save === 'slow') setTimeout(() => (busy = true));
	}
</script>

<svelte:window onsubmitcapture={leave} />

{#snippet own({ close }: { close: () => void })}<b id="own-head">Paso 1 de 2</b><button type="button" id="own-close" onclick={close}>Salir</button>{/snippet}
{#snippet buttons({ close }: { close: () => void })}
	{#if foot === 'danger'}<Button type="submit" variant="text" danger formaction="/delete">Eliminar</Button>{/if}
	{#if foot === 'two' || foot === 'three'}<Button variant="text" danger>Eliminar</Button>{/if}
	{#if foot === 'long'}<Button variant="text" danger>Eliminar para siempre</Button>{/if}
	{#if foot === 'three' || more}<Button variant="secondary">Duplicar</Button>{/if}
	{#if foot === 'leave'}<Button variant="secondary" onclick={close}>Salir sin guardar</Button>{/if}
	{#if save === 'aria'}<button type="submit" aria-disabled="true">Guardar</button>{:else}<Button type="submit" name="with" value="save" disabled={save === 'off'} {busy}>Guardar</Button>{/if}
{/snippet}

{#snippet task()}
	<Dialog bind:open beforeclose={leaving} width={width === 'none' ? undefined : Number(width)} title="Editar sección" closeLabel="Cerrar" header={head ? own : undefined} footer={foot === 'none' ? undefined : buttons} onclose={() => closed++} {busy} onsubmit={ends === 'onsubmit' ? send : undefined} formaction={ends === 'formaction' ? '/saved' : undefined} formmethod={method === 'get' ? 'get' : undefined}>
		<p id="text" style="margin:0">Lo que cambies se ve de inmediato.</p>
		{#if fields !== 'none'}
			<Field id="name" name="name" label="Nombre" required error={refused ?? (name ? undefined : 'Escribe un nombre')} bind:value={name} />
			<Field id="note" name="note" label="Nota" error={note === 'mal' ? 'Escribe otra nota' : undefined} bind:value={note} data-initial={initial ? '' : undefined} />
		{/if}
		{#if area}<TextArea id="area" name="area" label="Detalle" />{/if}
		{#if asks}
			<Button variant="text" danger popovertarget="delete">Eliminar sección</Button>
			<Dialog id="delete" title="¿Eliminar?" message="Se elimina para siempre." confirmLabel="Eliminar" cancelLabel="Cancelar" destructive formaction="/delete" />
		{/if}
		{#if pickers}
			<DatePicker id="day" name="day" label="Desde qué día" required error={!day || (said && wrong === 'day-said') ? 'Elige otro día' : undefined} bind:value={day} />
			<TimePicker id="time" name="time" label="A qué hora" required error={!time || (said && wrong === 'time-said') ? 'Elige otra hora' : undefined} bind:value={time} />
		{/if}
		{#if wrong === 'loose'}<label>Clave <input id="loose" name="loose" required /></label>{/if}
		{#each Array.from({ length: Number(lines) }, (_, i) => i) as line (line)}<p style="margin:0">Línea {line + 1}</p>{/each}
		{#if wrong === 'marked'}<label>Clave <input id="marked" aria-invalid="true" /></label>{/if}
	</Dialog>
{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh">
	<button type="button" id="before">Antes</button>
	<button type="button" id="open" onclick={() => (open = true)}>Editar</button>
	{#if around}<form id="around" onsubmit={(event) => (event.preventDefault(), outside++)}>{@render task()}</form>{:else}{@render task()}{/if}
	<button type="button" id="more" onclick={() => (more = !more)}>Más</button>
	<output id="asked">{asked.join()}</output><output id="closed">{closed}</output><output id="outside">{outside}</output><output id="saved">{saved.length}</output><output id="last">{saved.at(-1)}</output>
</div>
