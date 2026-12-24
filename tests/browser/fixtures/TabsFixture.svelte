<script lang="ts">
	import Tabs from '../../../components/Tabs/Tabs.svelte';

	/**
	 * `current` is the tab it opens on; `slow` writes the motion tokens of the page long and with a step of its own, so a change is still
	 * on its way when the next one is asked and what moves is seen to come from them; `words` is `long` for names that do not fit a phone; with `refuse`
	 * the product takes the person back to the first tab, whatever they ask.
	 */
	let { theme = 'light', current: start = '0', slow = '', words = 'short', refuse = '' }: { theme?: string; current?: string; slow?: string; words?: string; refuse?: string } = $props();
	let current = $state(Number(start));
	let said = $state('');
	let gone = $state(false);
	const names = $derived(words === 'long' ? ['Resumen general', 'Archivos del proyecto', 'Notas del equipo', 'Historial completo'] : ['Resumen', 'Archivos', 'Notas']);
	const contents = [summary, files, notes, notes];
</script>

{#snippet summary()}<p>Lo principal del proyecto, en pocas líneas.</p>{/snippet}
{#snippet files()}{#if gone}<p>Ya no hay archivos.</p>{:else}<p>Tres archivos: <a href="#plano" class="t-link">plano</a>, contrato y fotos.</p>{/if}{/snippet}
{#snippet notes()}<p>Todavía no hay notas.</p>{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px;font:400 16px/24px var(--font-text){slow ? ';--motion-fast:8s;--motion-base:9s;--move-reveal:40px' : ''}">
	<Tabs label="Detalle del proyecto" tabs={names.map((label, index) => ({ label, content: contents[index] }))} bind:current onchange={(index) => {
		said += index;
		if (refuse) current = 0;
	}} />
	<button type="button" id="product" onclick={() => (current = 2)}>Ir a Notas</button>
	<button type="button" id="empty" onclick={() => (gone = true)}>Quitar los archivos</button>
	<output id="said">{said}</output>
</div>
