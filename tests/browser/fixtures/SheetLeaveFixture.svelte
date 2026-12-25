<script lang="ts">
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';

	// What the product hears before a sheet closes. `stays`: the screens that say no, `sheet`, `one` or `two`, and `ask` for a sheet that opens a
	// question. `free`: the product draws the heads. `saving`: the sheet is busy. `lines`: how much text goes
	// before a last field.
	let { theme = 'light', stays = '', free = '', saving = '', lines = '0', size: start = 'half' }: { theme?: string; stays?: string; free?: string; saving?: string; lines?: string; size?: 'half' | 'full' } = $props();
	let open = $state(false);
	let one = $state(false);
	let two = $state(false);
	let asking = $state(false);
	let size = $derived(start);
	let closed = $state(0);
	const heard = $state<string[]>([]);
	const before = (who: string) => (by: string) => {
		heard.push(`${who}:${by}`);
		if (stays.includes('ask') && who === 'sheet') asking = true;
		return !stays.includes(who) && !(stays.includes('ask') && who === 'sheet');
	};
	const head = $derived(free ? { label: 'Editar elemento' } : { title: 'Editar elemento', closeLabel: 'Cerrar' });
</script>

{#snippet top()}<h2>Editar elemento</h2><button type="button" id="x" onclick={() => (open = false)}>Cerrar</button>{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh">
	<button type="button" id="open" onclick={() => (open = true)}>Abrir</button>
	<Sheet bind:open bind:size {...head as { title: string; closeLabel: string }} header={free ? top : undefined} busy={!!saving} beforeclose={before('sheet')} onclose={() => closed++}>
		<input id="name" class="t-input" aria-label="Nombre" />
		<button type="button" id="to-one" onclick={() => (one = true)}>Detalles</button>
		{#if Number(lines)}
			{#each Array.from({ length: Number(lines) }, (_, i) => i) as line (line)}<p style="margin:0">Línea {line + 1}</p>{/each}
			<input id="last" class="t-input" aria-label="Nota" />
		{/if}
		<Sheet bind:open={one} title="Detalles" closeLabel="Cerrar" beforeclose={before('one')}>
			<input id="note" class="t-input" aria-label="Nota" />
			<button type="button" id="to-two" onclick={() => (two = true)}>Más</button>
			<Sheet bind:open={two} title="Más" closeLabel="Cerrar" beforeclose={before('two')}><input id="more" class="t-input" aria-label="Otro" /></Sheet>
		</Sheet>
	</Sheet>
	<Dialog bind:open={asking} role="alertdialog" label="¿Salir sin guardar?">
		<p>Se pierde lo que escribiste.</p>
		{#snippet footer()}
			<button type="button" id="stay" onclick={() => (asking = false)}>Seguir</button>
			<button type="button" id="leave" onclick={() => ((asking = false), (open = false))}>Salir</button>
		{/snippet}
	</Dialog>
	<output id="heard">{heard.join()}</output><output id="closed">{closed}</output>
</div>
