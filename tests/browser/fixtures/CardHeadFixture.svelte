<script lang="ts">
	import Card from '../../../components/Card/Card.svelte';
	import Menu from '../../../components/Menu/Menu.svelte';

	let { theme = 'light', words, href }: { theme?: string; words?: string; href?: string } = $props();
	/** One word that does not fit, or as many long words as asked for, which make the head taller. */
	const detail = $derived(words ? Array(Number(words)).fill('Supercalifragilisticoespialidoso').join(' ') : 'x'.repeat(120));
	const items = ['Editar', 'Duplicar', 'Compartir', 'Pausar', 'Mover', 'Archivar'].map((label) => ({ value: label, label }));
</script>

<!-- A card of a fixed height whose head does not fit, alone on the page, so whatever is drawn under it is its own -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;box-sizing:border-box;min-height:900px">
	<Card fixed title="Taller de dibujo" {detail} {href}>
		{#snippet options()}<Menu label="Opciones" triggerClass="t-iconbtn t-iconbtn--plain" {items}>{#snippet trigger()}⋮{/snippet}</Menu>{/snippet}
		<p>Quedan 4 lugares.</p>
		{#snippet actions()}{#if !href}<button type="button" class="t-btn t-btn--primary">Apartar lugar</button>{/if}{/snippet}
	</Card>
</div>
