<script lang="ts">
	import QrCode from '../../../components/QrCode/QrCode.svelte';

	// `beside` is a text next to the QR, in a row
	let { theme = 'light', beside, ...props }: { theme?: string; beside?: string; value: string } = $props();
</script>

<!-- A QR as a product puts it in the 24 margin of a screen -->
<div class="telar" data-theme={theme} style="padding:24px;{beside ? 'display:flex;gap:16px' : ''}">
	<QrCode label="Código QR que abre la página del evento" {...props} />
	{#if beside}<p style="margin:0">{beside}</p>{/if}
</div>
