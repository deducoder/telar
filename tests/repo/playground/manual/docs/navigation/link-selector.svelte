<script lang="ts">
	import LinkSelector from '../../../../../../components/LinkSelector/LinkSelector.svelte';

	// The example is its own content: tapping the marked link goes back to the top of this box, not of the page of the manual
	let content = $state<HTMLElement>();
</script>

<div style="padding:16px" bind:this={content}>
	<LinkSelector
		label="Secciones"
		current={1}
		scroller={content}
		links={[
			{ href: '#resumen', label: 'Resumen' },
			{ href: '#actividad', label: 'Actividad' },
			{ href: '#ajustes', label: 'Ajustes' }
		]}
	/>
</div>
