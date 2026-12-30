<script lang="ts">
	import CopyButton from '../../../../../components/CopyButton/CopyButton.svelte';
	import QrCode from '../../../../../components/QrCode/QrCode.svelte';

	const code = 'AB12-CD34';
</script>

<div style="display:flex;flex-direction:column;align-items:center;gap:12px">
	<QrCode value={code} label="Código QR con tu código de acceso" />
	<strong>{code}</strong>
	<CopyButton value={code} label="Copiar código" />
</div>
