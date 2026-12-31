<script lang="ts">
	import Tabs from '../../../../../components/Tabs/Tabs.svelte';

	let { current = 0, labels, ...props }: { current?: number; labels?: string[]; [prop: string]: any } = $props();

	// Each name has its content; one with none says that it is empty
	const contents = { Resumen: summary, Archivos: files, Notas: notes };
	const tabs = $derived(labels!.map((label) => ({ label, content: contents[label as keyof typeof contents] ?? empty })));
</script>

{#snippet summary()}
	<dl class="t-dl">
		<div><dt>Empieza</dt><dd>Lunes 4</dd></div>
		<div><dt>Termina</dt><dd>Viernes 15</dd></div>
	</dl>
{/snippet}

{#snippet files()}
	<div class="t-line"><span>Boceto del mural<small>Imagen, 2 MB</small></span></div>
	<div class="t-line"><span>Lista de colores<small>Texto, 1 página</small></span></div>
{/snippet}

{#snippet notes()}
	<div class="t-field">
		<label class="t-label" for="try-tabs-note">Nota para el grupo</label>
		<textarea class="t-input" id="try-tabs-note" rows="3"></textarea>
	</div>
{/snippet}

{#snippet empty()}<p class="t-help">Aún no hay nada aquí.</p>{/snippet}

<Tabs {tabs} label="Detalle del proyecto" bind:current {...props} />
