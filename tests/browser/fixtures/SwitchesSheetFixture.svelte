<script lang="ts">
	import Sheet from '../../../components/Sheet/Sheet.svelte';
	import SheetTaskHead from './SheetTaskHead.svelte';

	let { theme = 'light', mixed = '' }: { theme?: string; mixed?: string } = $props();
	let open = $state(true);
	let on = $state(true);
	let draft = $state('Agenda');
	const w = window as unknown as { __applied: boolean[]; __saved: string[] };
	w.__applied = [];
	w.__saved = [];
</script>

{#snippet switches()}
	<div class="t-group">
		<label class="t-line">
			<span>Recibir solicitudes<small>Si las pausas, nadie puede enviar nuevas.</small></span>
			<input class="t-switch" id="sw" type="checkbox" role="switch" bind:checked={on} onchange={() => w.__applied.push(on)} />
		</label>
	</div>
{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	{#if mixed}
		<Sheet bind:open label="Ajustes">
			{#snippet header()}<SheetTaskHead title="Ajustes" detail="Agenda" close="Cerrar" onclose={() => (open = false)} done="Guardar" form="settings" />{/snippet}
			<form id="settings" onsubmit={(event) => { event.preventDefault(); w.__saved.push(draft); }}><div class="t-field"><label class="t-label" for="name">Nombre</label><input class="t-input" id="name" bind:value={draft} /></div></form>
			{@render switches()}
		</Sheet>
	{:else}
		<Sheet bind:open title="Ajustes" closeLabel="Cerrar">
			{@render switches()}
			<span class="t-help" id="help">Los cambios se aplican al tocar.</span>
		</Sheet>
	{/if}
</div>
