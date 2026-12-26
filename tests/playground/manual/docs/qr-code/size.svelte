<script lang="ts">
	import QrCode from '../../../../../components/QrCode/QrCode.svelte';
</script>

<div style="display:flex;flex-wrap:wrap;gap:24px">
	<QrCode value="https://ejemplo.com" label="Código QR que abre ejemplo.com, normal" />
	<QrCode size="small" value="https://ejemplo.com" label="Código QR que abre ejemplo.com, chico" />
</div>
