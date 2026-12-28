<script lang="ts">
	import Card from '../../../components/Card/Card.svelte';
	import Menu from '../../../components/Menu/Menu.svelte';

	let { theme = 'light', options = '6', href, next }: { theme?: string; options?: string; href?: string; next?: string } = $props();
	const items = $derived(['Editar', 'Duplicar', 'Compartir', 'Pausar', 'Mover', 'Archivar'].slice(0, Number(options)).map((label) => ({ value: label, label })));
</script>

<!-- Two cards, one right under the other as in a list of cards, each with a menu in its options that is taller than what is left of its card -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;width:390px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px">
	{#each ['first', 'next'] as id (id)}
		<div {id}>
			<Card title="Taller de dibujo" detail="Sábados, 10:00" href={id === 'next' ? next : href}>
				{#snippet options()}<Menu label="Opciones" triggerClass="t-iconbtn t-iconbtn--plain" {items}>{#snippet trigger()}⋮{/snippet}</Menu>{/snippet}
				<p>Quedan 4 lugares.</p>
			</Card>
		</div>
	{/each}
</div>
