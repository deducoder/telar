<script lang="ts">
	import Sheet from '../../../../components/Sheet/Sheet.svelte';

	// A sheet written in the content of another, with no `section`: `apart` passes `section={false}` to it.
	// Inside it there is one more, and one more inside that: three screens deep, each written in the one before
	let { theme = 'light', apart = '' }: { theme?: string; apart?: string } = $props();
	let outer = $state(true);
	let inner = $state(false);
	let third = $state(false);
	let fourth = $state(false);
</script>

<div class="telar" data-theme={theme} id="stage">
	<Sheet bind:open={outer} title="Perfil" closeLabel="Cerrar">
		<input id="name" class="t-input" aria-label="Nombre" />
		<button type="button" class="t-btn" id="more" onclick={() => (inner = true)}>Más</button>
		<Sheet bind:open={inner} title="Detalle" closeLabel="Cerrar" section={apart ? false : undefined}>
			<p id="detail">Detalle</p>
			<button type="button" class="t-btn" id="deeper" onclick={() => (third = true)}>Más adentro</button>
			<Sheet bind:open={third} title="Foto" closeLabel="Cerrar">
				<input id="note" class="t-input" aria-label="Nota" />
				<button type="button" class="t-btn" id="deepest" onclick={() => (fourth = true)}>Encuadrar</button>
				<Sheet bind:open={fourth} title="Encuadre" closeLabel="Cerrar">
					<p id="frame">Encuadre</p>
				</Sheet>
			</Sheet>
		</Sheet>
	</Sheet>
</div>
