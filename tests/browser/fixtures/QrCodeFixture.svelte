<script lang="ts">
	import QrCode from '../../../components/QrCode/QrCode.svelte';

	let { theme = 'light', ...props }: { theme?: string; value: string } = $props();
</script>

<!-- A QR as a product puts it in the 24 margin of a screen -->
<div class="telar" data-theme={theme} style="padding:24px">
	<QrCode label="Código QR que abre la página del evento" {...props} />
</div>
