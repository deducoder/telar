<script lang="ts">
	// The wide footer of the manual, as a product puts it on its page
	import Footer from '../../playground/manual/docs/footer/content-footer-2.svelte';
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px">
	<Footer />
</div>
