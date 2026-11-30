<script lang="ts">
	import { createRawSnippet } from 'svelte';
	import OptionalList from '../../../../components/OptionalList/OptionalList.svelte';

	let { theme = 'light', folded = '' }: { theme?: string; folded?: string } = $props();
	const body = createRawSnippet(() => ({ render: () => '<p style="margin:0">Onions, tomato, lettuce</p>' }));
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:328px;padding:16px">
	<OptionalList title="Elementos" summary="Todos" folded={folded === '1'} children={body} />
</div>
