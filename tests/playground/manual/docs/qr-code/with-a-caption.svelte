<script lang="ts">
	import QrCode from '../../../../../components/QrCode/QrCode.svelte';
</script>

<figure style="margin:0;display:flex;flex-direction:column;align-items:flex-start;gap:12px">
	<QrCode size="small" value="https://ejemplo.com/evento" label="Código QR que abre la página del evento" />
	<figcaption style="font:400 15px/22px var(--font-text)">Escanéalo para ver el evento</figcaption>
</figure>
