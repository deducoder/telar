<script lang="ts" module>
	export const device = 'Open the sheet and swipe back from the edge: the sheet closes and the page scrolls again';
</script>

<script lang="ts">
	import Sheet from '../../../../components/Sheet.svelte';

	// A product closes its sheet when the history changes: the back button of the phone, or a link to another page.
	let { theme = 'light' }: { theme?: string } = $props();
	let open = $state(false);
	const w = window as unknown as { __open: () => void };
	w.__open = () => {
		history.pushState({ sheet: true }, '', '#sheet');
		open = true;
	};
	$effect(() => {
		const close = () => (open = false);
		window.addEventListener('popstate', close);
		return () => window.removeEventListener('popstate', close);
	});
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:2400px">
	<button id="open" class="t-btn t-btn--primary" onclick={() => w.__open()}>Open</button>
	<Sheet bind:open title="Title" closeLabel="Close">
		<p>Content</p>
	</Sheet>
</div>
