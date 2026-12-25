<script lang="ts">
	import Button from '../../../components/Button/Button.svelte';
	import DatePicker from '../../../components/DatePicker/DatePicker.svelte';
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import Field from '../../../components/Field/Field.svelte';
	import TextArea from '../../../components/TextArea/TextArea.svelte';
	import TimePicker from '../../../components/TimePicker/TimePicker.svelte';

	// A Dialog a person opens from its button, with the head, the form and the foot of the product. `head`: none. `fields`: none leaves only
	// text. `foot`: none, `three` decisions, or `leave`, with one that closes. `role`: how it is told. `lines`: how much text goes after the
	// fields. `pickers`: a day and a time too, after the other fields or `first`. `initial`: a field the product asks to start in. `ends`: the form calls onsubmit or goes to its
	// address. `loaded`: open from the start. `stays`: the product keeps it open when the person leaves it. `width`: how wide the product asks it to be, or `none`
	let { theme = 'light', head = '', fields = 'yes', foot = 'save', role = 'dialog', lines = '0', pickers = '', initial = '', ends = '', loaded = '', stays = '', width = '560' }: { theme?: string; head?: string; fields?: string; foot?: string; role?: 'dialog' | 'alertdialog'; lines?: string; pickers?: string; initial?: string; ends?: string; loaded?: string; stays?: string; width?: string } = $props();
	let open = $state(!!loaded);
	let saved = $state.raw<string[]>([]);
	let name = $state<string | null>('Sección uno');
	let day = $state<string | null>('2026-12-22');
	let time = $state<string | null>('10:30');
	// What the product heard before it closed
	let asked = $state<string[]>([]);

	function leaving(by: string) {
		asked.push(by);
		if (stays) return false;
	}
	function send(event: SubmitEvent) {
		event.preventDefault();
		saved = [...saved, JSON.stringify(Object.fromEntries(new FormData(event.target as HTMLFormElement, event.submitter)))];
		open = false;
	}
</script>

{#snippet top()}
	<div id="head" style="display:flex;align-items:center;gap:4px">
		<h2 style="flex:1;min-width:0">Editar sección</h2>
		<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Cerrar" style="margin-block:-8px" onclick={() => (open = false)}>X</button>
	</div>
{/snippet}
{#snippet when()}
	<DatePicker id="day" name="day" label="Desde qué día" bind:value={day} />
	<TimePicker id="time" name="time" label="A qué hora" bind:value={time} />
{/snippet}
{#snippet buttons()}
	<div id="foot" style="display:flex;flex-wrap:wrap;gap:8px">
		{#if foot === 'three'}<Button variant="text" danger>Eliminar</Button><Button variant="secondary">Duplicar</Button>{/if}
		{#if foot === 'leave'}<Button variant="secondary" onclick={() => (open = false)}>Salir sin guardar</Button>{/if}
		<Button type="submit" form="edit" name="with" value="save">Guardar</Button>
	</div>
{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh">
	<button type="button" id="before">Antes</button>
	<button type="button" id="open" onclick={() => (open = true)}>Editar</button>
	<Dialog bind:open label="Editar la sección uno" {role} width={width === 'none' ? undefined : Number(width)} beforeclose={leaving} header={head === 'none' ? undefined : top} footer={foot === 'none' ? undefined : buttons}>
		<p id="text" style="margin:0">Lo que cambies se ve de inmediato.</p>
		<form id="edit" action={ends === 'formaction' ? '/saved' : undefined} method="post" enctype="multipart/form-data" onsubmit={ends === 'onsubmit' ? send : undefined}>
			{#if pickers === 'first'}{@render when()}{/if}
			{#if fields !== 'none'}
				<Field id="name" name="name" label="Nombre" required error={name ? undefined : 'Escribe un nombre'} bind:value={name} />
				<TextArea id="note" name="note" label="Nota" data-initial={initial ? '' : undefined} />
			{/if}
			{#if pickers && pickers !== 'first'}{@render when()}{/if}
		</form>
		{#each Array.from({ length: Number(lines) }, (_, i) => i) as line (line)}<p style="margin:0">Línea {line + 1}</p>{/each}
	</Dialog>
	<output id="asked">{asked.join()}</output><output id="saved">{saved.length}</output><output id="last">{saved.at(-1)}</output>
</div>
