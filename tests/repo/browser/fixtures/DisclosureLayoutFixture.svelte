<script lang="ts">
	import { createRawSnippet } from 'svelte';
	import Disclosure from '../../../../components/Disclosure/Disclosure.svelte';

	// `grid` puts two disclosures side by side; `fixed` follows one with an element that is out of the flow
	let { layout = 'grid' }: { layout?: string } = $props();
	const body = createRawSnippet(() => ({ render: () => '<div style="height:120px">Details</div>' }));
</script>

<div class="telar" style="background:var(--surface);color:var(--text);width:328px;padding:16px">
	{#if layout === 'grid'}
		<div id="group" style="display:grid;grid-template-columns:1fr 1fr;column-gap:16px;align-items:start">
			<Disclosure title="Left" children={body} />
			<Disclosure title="Right" children={body} />
		</div>
	{:else}
		<div id="group">
			<Disclosure title="Older items" children={body} />
			<p id="fixed" style="position:fixed;bottom:0;left:0;margin:0;height:20px">Fixed</p>
			<p id="after-one" style="margin:16px 0 0;height:40px">After</p>
		</div>
	{/if}
</div>
