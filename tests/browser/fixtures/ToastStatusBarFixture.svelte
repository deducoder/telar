<script lang="ts">
	import Toast from '../../../components/Toast/Toast.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';

	// The case of TELAR-315 for an iPhone: a toast of each tone to drag up to the top edge, over a page taller than the screen and
	// with a sheet that can be opened under it, to see that the status bar keeps its color.
	let { theme = 'light' }: { theme?: string } = $props();

	interface Message {
		id: number;
		tone: 'success' | 'info' | 'danger';
		text: string;
	}

	let toast = $state<Message | null>(null);
	let open = $state(false);
	let count = 0;
	const texts = { success: 'Elemento guardado', info: 'Pasó a Sección dos', danger: 'No se pudo guardar' };
	const show = (tone: Message['tone']) => (toast = { id: ++count, tone, text: texts[tone] });
</script>

{#snippet buttons()}
	<div style="display:flex;flex-wrap:wrap;gap:8px">
		<button type="button" class="t-btn t-btn--secondary" onclick={() => show('success')}>Éxito</button>
		<button type="button" class="t-btn t-btn--secondary" onclick={() => show('info')}>Información</button>
		<button type="button" class="t-btn t-btn--secondary" onclick={() => show('danger')}>Error</button>
	</div>
{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;padding:96px 16px 16px;box-sizing:border-box">
	{@render buttons()}
	<button type="button" class="t-btn t-btn--secondary" style="margin-top:8px" onclick={() => (open = true)}>Abrir hoja</button>
	{#each Array.from({ length: 40 }, (_, i) => i + 1) as line (line)}
		<p>Línea {line} de la página.</p>
	{/each}
	<Sheet bind:open title="Elemento" closeLabel="Cerrar">
		<p>Lanza un toast con la hoja abierta.</p>
		{@render buttons()}
	</Sheet>
	<Toast {toast} ondismiss={() => (toast = null)} />
</div>
