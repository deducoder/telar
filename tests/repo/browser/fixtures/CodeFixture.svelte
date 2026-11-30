<script lang="ts">
	import CodeDisplay from '../../../../components/CodeDisplay/CodeDisplay.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:24px">
	<CodeDisplay value="ABC123" label="Your code" qrLabel="QR code" copyLabel="Copy" />
</div>
