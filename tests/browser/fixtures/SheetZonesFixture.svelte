<script lang="ts">
	import Button from '../../../components/Button/Button.svelte';
	import Field from '../../../components/Field/Field.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';

	// A Sheet with the head, the content and the foot of the product. `head`: `none` leaves the title and the close of Telar. `foot`: `none` leaves
	// it out. `find`: `head` puts a text field in the head of the product. `fields`: `none` leaves only text. `lines`: how much text goes after them. `one` and `two`: the sections, one written in the
	// other, each `free` or `plain`, and with a foot when it says `foot`. `size`: how tall it opens. `word`: a word that does not fit.
	let { theme = 'light', head = '', foot = '', fields = '', lines = '0', one = 'plain', two = 'plain', size: start = 'half', word = '', find = '' }: { theme?: string; head?: string; foot?: string; fields?: string; lines?: string; one?: string; two?: string; size?: 'half' | 'full'; word?: string; find?: string } = $props();
	let open = $state(false);
	let first = $state(false);
	let second = $state(false);
	let size = $derived(start);
	let saved = $state(0);
	const own = $derived(head === 'none' ? { title: 'Editar elemento', closeLabel: 'Cerrar' } : { label: 'Editar el elemento uno', header: top });
</script>

{#snippet bar(id: string, title: string, act: string, onclick: () => void)}
	<div {id} style="display:flex;align-items:center;gap:8px">
		<h2 style="flex:1;min-width:0">{title}</h2>
		{#if find === 'head' && id === 'head'}<input class="t-input" id="find" aria-label="Buscar" style="width:120px" />{/if}
		<Button variant="secondary" id="{id}-act" {onclick}>{act}</Button>
	</div>
{/snippet}
{#snippet top()}{@render bar('head', word || 'Editar elemento', 'Cerrar', () => (open = false))}{/snippet}
{#snippet oneTop()}{@render bar('one-head', 'Detalles', 'Volver', () => (first = false))}{/snippet}
{#snippet twoTop()}{@render bar('two-head', 'Más', 'Atrás', () => (second = false))}{/snippet}
{#snippet buttons()}
	<div id="foot"><Button block type="submit" form="edit" id="save">Guardar</Button></div>
{/snippet}
{#snippet oneFoot()}<Button block id="one-foot" onclick={() => (first = false)}>Aplicar</Button>{/snippet}
{#snippet twoFoot()}<Button block id="two-foot" onclick={() => (second = false)}>Aplicar</Button>{/snippet}
{#snippet text(many: number)}{#each Array.from({ length: many }, (_, i) => i) as line (line)}<p style="margin:0">Línea {line + 1}</p>{/each}{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh">
	<button type="button" id="open" onclick={() => (open = true)}>Editar</button>
	<Sheet bind:open bind:size {...own as { label: string; header: typeof top }} footer={foot === 'none' ? undefined : buttons}>
		<p id="first" style="margin:0">{word || 'Lo que cambies se ve de inmediato.'}</p>
		{#if fields !== 'none'}
			<form id="edit" onsubmit={(event) => (event.preventDefault(), saved++)}><Field id="name" name="name" label="Nombre" /></form>
			<button type="button" class="t-btn t-btn--secondary" id="to-one" onclick={() => (first = true)}>Detalles</button>
		{/if}
		{@render text(Number(lines))}
		{#if fields === 'last'}<Field id="last" name="last" label="Nota" />{/if}
		<Sheet bind:open={first} label="Detalles del elemento" title="Detalles" closeLabel="Cerrar" header={one.includes('free') ? oneTop : undefined} footer={one.includes('foot') ? oneFoot : undefined}>
			<Field id="note" name="note" label="Nota" />
			<button type="button" class="t-btn t-btn--secondary" id="to-two" onclick={() => (second = true)}>Más</button>
			{@render text(Number(lines))}
			<Sheet bind:open={second} label="Más del elemento" title="Más" closeLabel="Cerrar" header={two.includes('free') ? twoTop : undefined} footer={two.includes('foot') ? twoFoot : undefined}>
				<Field id="more" name="more" label="Otro" />
				{@render text(Number(lines))}
			</Sheet>
		</Sheet>
	</Sheet>
	<output id="saved">{saved}</output>
</div>
