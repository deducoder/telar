<script lang="ts">
	import Dialog from '../../../components/Dialog/Dialog.svelte';

	// A Dialog and what the keyboard reaches in it. `first` and `last`: what its content has before and after its field, one that a person cannot
	// reach. `field`: none leaves the content with only text. `lines`: how much text, and `long`: each line takes several. `head` and `foot`: a button in each. `role`: how it is told
	let { theme = 'light', first = '', last = '', field = 'yes', lines = '0', long = '', head = '', foot = '', role = 'dialog' }: { theme?: string; first?: string; last?: string; field?: string; lines?: string; long?: string; head?: string; foot?: string; role?: 'dialog' | 'alertdialog' } = $props();
	let open = $state(false);
	let more = $state(0);
	let late = $state(false);
</script>

{#snippet unreachable(kind: string)}
	{#if kind === 'hidden'}<input type="hidden" name="id" value="1" />
	{:else if kind === 'none'}<div style="display:none"><input /></div>
	{:else if kind === 'invisible'}<div style="visibility:hidden"><input /></div>
	{:else if kind === 'inert'}<div inert><input /></div>
	{:else if kind === 'fieldset'}<fieldset disabled><input /></fieldset>
	{:else if kind === 'closed'}<details><summary tabindex="-1">Más</summary><input /></details>{/if}
{/snippet}
{#snippet top()}<h2>Elemento uno</h2><button type="button" id="close" onclick={() => (open = false)}>Cerrar</button>{/snippet}
{#snippet bottom()}<button type="button" id="save">Guardar</button>{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh">
	<button type="button" id="open" onclick={() => (open = true)}>Abrir</button>
	<button type="button" id="more" onclick={() => (more = 80)}>Más texto</button>
	<button type="button" id="less" onclick={() => (more = 0)}>Menos texto</button>
	<button type="button" id="late" onclick={() => (late = true)}>Un campo</button>
	<Dialog bind:open label="Elemento uno" {role} header={head ? top : undefined} footer={foot ? bottom : undefined}>
		<form>
			{@render unreachable(first)}
			{#if field === 'yes'}<input id="f" /><input id="g" />{/if}
			{@render unreachable(last)}
			{#each Array.from({ length: Number(lines) + more }, (_, i) => i) as line (line)}<p style="margin:0">Línea {line + 1}{long ? ', con un texto que no cabe en un renglón de un teléfono y sigue en los de abajo hasta que termina' : ''}</p>{/each}
			{#if late}<input id="h" />{/if}
		</form>
	</Dialog>
</div>
