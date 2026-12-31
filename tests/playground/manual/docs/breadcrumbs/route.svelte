<script lang="ts">
	import Breadcrumbs from '../../../../../components/Breadcrumbs/Breadcrumbs.svelte';
	import Button from '../../../../../components/Button/Button.svelte';

	const levels = ['Inicio', 'Proyectos', '2026', 'Jalisco', 'Contratos', 'Mural del centro', 'Pagos'].map((label, i) => ({ label, href: `#nivel-${i + 1}` }));
	let at = $state(5);
	const next = $derived(levels[at]);

	/** Opens the level of a link without leaving the page, as the router of a product does. */
	function router(node: HTMLElement) {
		const open = (event: MouseEvent) => {
			const link = (event.target as Element).closest('a');
			if (!link) return;
			event.preventDefault();
			at = levels.findIndex((level) => level.href === link.getAttribute('href')) + 1;
		};
		node.addEventListener('click', open);
		return () => node.removeEventListener('click', open);
	}
</script>

<div style="display:flex;flex-direction:column;align-items:stretch;gap:12px" {@attach router}>
	<Breadcrumbs items={levels.slice(0, at)} label="Dónde estás" />
	<h3 style="margin:0;font:400 28px/36px var(--font-title)">{levels[at - 1].label}</h3>
	<div><Button small variant="secondary" disabled={!next} onclick={() => at++}>{next ? `Entrar a «${next.label}»` : 'Es el último nivel'}</Button></div>
</div>
