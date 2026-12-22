<script lang="ts">
	import { untrack } from 'svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';

	// A sheet written in the content of another, with no `section`: `apart` passes `section={false}` to it.
	// Inside it there is one more, and one more inside that, three sections deep, and a fourth that is too many: each written in the one before.
	// `load`: the first section is written next to the sheet and opens with it, as the page loads at its address: it and the ones
	// opened from it are layers of their own
	let { theme = 'light', apart = '', load = '' }: { theme?: string; apart?: string; load?: string } = $props();
	let outer = $state(true);
	let inner = $state(untrack(() => !!load));
	let third = $state(false);
	let fourth = $state(false);
	let fifth = $state(false);
</script>

{#snippet detail()}
	<Sheet bind:open={inner} title="Detalle" closeLabel="Cerrar" section={apart ? false : load ? true : undefined}>
		<p id="detail">Detalle</p>
		<button type="button" class="t-btn" id="deeper" onclick={() => (third = true)}>Más adentro</button>
		<Sheet bind:open={third} title="Foto" closeLabel="Cerrar">
			<input id="note" class="t-input" aria-label="Nota" />
			<button type="button" class="t-btn" id="deepest" onclick={() => (fourth = true)}>Encuadrar</button>
			<Sheet bind:open={fourth} title="Encuadre" closeLabel="Cerrar">
				<p id="frame">Encuadre</p>
				<button type="button" class="t-btn" id="too-deep" onclick={() => (fifth = true)}>Otra más</button>
				<Sheet bind:open={fifth} title="De más" closeLabel="Cerrar">
					<p>De más</p>
				</Sheet>
			</Sheet>
		</Sheet>
	</Sheet>
{/snippet}

<div class="telar" data-theme={theme} id="stage">
	<Sheet bind:open={outer} title="Perfil" closeLabel="Cerrar">
		<input id="name" class="t-input" aria-label="Nombre" />
		<button type="button" class="t-btn" id="more" onclick={() => (inner = true)}>Más</button>
		<button type="button" class="t-btn" id="all" onclick={() => (inner = third = fourth = fifth = true)}>Todo</button>
		{#if !load}{@render detail()}{/if}
	</Sheet>
	{#if load}{@render detail()}{/if}
</div>
